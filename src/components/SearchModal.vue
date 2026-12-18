<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStreamStore } from '../stores/streamStore'
import { cleanTitle, formatDuration, hideBrokenImage } from '../utils/format'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const store = useStreamStore()
const router = useRouter()
const route = useRoute()

const query = ref('')
const active = ref(0)
const input = ref<HTMLInputElement | null>(null)

const q = computed(() => query.value.trim().toLowerCase())

interface Entry {
  key: string
  kind: 'tv' | 'vod'
  title: string
  sub: string
  thumb?: string
  duration?: string
  go: () => void
}

const here = computed(() => encodeURIComponent(route.fullPath))

const tvAll = computed(() =>
  store.channels.filter(
    c => c.name !== 'itvt-now' && (!q.value || c.title.toLowerCase().includes(q.value) || c.programName.toLowerCase().includes(q.value)),
  ),
)

const vodAll = computed(() => {
  if (!q.value) return [...store.vodItems].sort((a, b) => b.releaseTime - a.releaseTime)
  return store.vodItems.filter(v => cleanTitle(v.title).toLowerCase().includes(q.value) || v.programName.toLowerCase().includes(q.value))
})

const total = computed(() => tvAll.value.length + vodAll.value.length)

const sections = computed(() => {
  const tvLimit = q.value ? 4 : 3
  const vodLimit = q.value ? 6 : 4
  const tv: Entry[] = tvAll.value.slice(0, tvLimit).map(c => ({
    key: 'tv-' + c.id,
    kind: 'tv',
    title: c.title,
    sub: c.programName,
    go: () => router.push('/live/' + c.name + '?ref=' + here.value),
  }))
  const vod: Entry[] = vodAll.value.slice(0, vodLimit).map(v => ({
    key: 'vod-' + v.id,
    kind: 'vod',
    title: cleanTitle(v.title),
    sub: [cleanTitle(v.programName) !== cleanTitle(v.title) ? cleanTitle(v.programName) : '', v.part ? `Część ${v.part}` : ''].filter(Boolean).join(' · '),
    thumb: v.thumbnailUrl,
    duration: formatDuration(v.duration),
    go: () => router.push(`/vod/${v.programSlug}/${v.part}?ref=` + here.value),
  }))
  return [
    { label: q.value ? 'Kanały TV' : 'Kanały na żywo', items: tv },
    { label: q.value ? 'Programy VOD' : 'Najnowsze VOD', items: vod },
  ].filter(s => s.items.length)
})

const flat = computed(() => sections.value.flatMap(s => s.items))

function indexOf(entry: Entry): number {
  return flat.value.findIndex(e => e.key === entry.key)
}

// podświetlenie pierwszego trafienia (bez v-html)
function parts(text: string): { t: string; m: boolean }[] {
  if (!q.value) return [{ t: text, m: false }]
  const i = text.toLowerCase().indexOf(q.value)
  if (i < 0) return [{ t: text, m: false }]
  return [
    { t: text.slice(0, i), m: false },
    { t: text.slice(i, i + q.value.length), m: true },
    { t: text.slice(i + q.value.length), m: false },
  ].filter(p => p.t)
}

function close() {
  emit('close')
}

function choose(entry: Entry) {
  close()
  entry.go()
}

function showAll() {
  const text = query.value.trim()
  close()
  if (!text) return
  store.searchQuery = text
  router.push('/search?q=' + encodeURIComponent(text))
}

function onEnter() {
  const e = flat.value[active.value]
  if (q.value && !e) return showAll()
  if (e) choose(e)
}

function move(delta: number) {
  const n = flat.value.length
  if (!n) return
  active.value = (active.value + delta + n) % n
  nextTick(() => document.getElementById('sr-' + active.value)?.scrollIntoView({ block: 'nearest' }))
}

watch(query, () => {
  active.value = 0
})

watch(
  () => props.open,
  async (v) => {
    if (!v) return
    query.value = ''
    active.value = 0
    await nextTick()
    input.value?.focus()
  },
)
</script>

<template>
  <Teleport to="body">
    <Transition name="sm">
      <div v-if="open" class="sm-overlay" @click.self="close" @keydown.esc="close">
        <div class="sm-card" role="dialog" aria-modal="true" aria-label="Szukaj">
          <div class="sm-head">
            <svg class="sm-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              ref="input"
              v-model="query"
              class="sm-input"
              type="text"
              placeholder="Szukaj programów i kanałów"
              role="combobox"
              aria-expanded="true"
              aria-controls="sm-list"
              :aria-activedescendant="flat.length ? 'sr-' + active : undefined"
              autocomplete="off"
              spellcheck="false"
              @keydown.down.prevent="move(1)"
              @keydown.up.prevent="move(-1)"
              @keydown.enter.prevent="onEnter"
              @keydown.esc.prevent="close"
            />
            <button class="sm-esc" @click="close" aria-label="Zamknij"><kbd>ESC</kbd></button>
          </div>

          <div id="sm-list" class="sm-body" role="listbox">
            <template v-if="flat.length">
              <section v-for="s in sections" :key="s.label" class="sm-group">
                <h2 class="sm-group-title">{{ s.label }}</h2>
                <div
                  v-for="e in s.items"
                  :id="'sr-' + indexOf(e)"
                  :key="e.key"
                  class="sm-item"
                  :class="{ active: indexOf(e) === active }"
                  role="option"
                  :aria-selected="indexOf(e) === active"
                  @mousemove="active = indexOf(e)"
                  @click="choose(e)"
                >
                  <div v-if="e.kind === 'vod'" class="sm-thumb-wrap">
                    <img v-if="e.thumb" :src="e.thumb" alt="" class="sm-thumb skeleton" loading="lazy" @error="hideBrokenImage" />
                    <span v-if="e.duration" class="sm-duration">{{ e.duration }}</span>
                  </div>
                  <div v-else class="sm-thumb-wrap sm-thumb-wrap--live">
                    <span class="sm-thumb-name" aria-hidden="true">{{ e.title }}</span>
                  </div>
                  <div class="sm-text">
                    <span class="sm-title"><template v-for="(p, i) in parts(e.title)" :key="i"><mark v-if="p.m">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></span>
                    <span v-if="e.sub" class="sm-sub">{{ e.sub }}</span>
                  </div>
                  <kbd v-if="indexOf(e) === active" class="sm-enter">↵</kbd>
                </div>
              </section>
            </template>
            <p v-else class="sm-empty">Brak wyników dla „{{ query }}”</p>
          </div>

          <div class="sm-foot">
            <span class="sm-hints"><kbd>↵</kbd> wybierz <kbd>↑</kbd><kbd>↓</kbd> nawigacja <kbd>esc</kbd> zamknij</span>
            <button v-if="q && total" class="sm-all" @click="showAll">Wszystkie wyniki ({{ total }})</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sm-overlay {
  position: fixed;
  inset: 0;
  z-index: 100000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 10vh 16px 16px;
  background: rgba(0, 0, 0, 0.7);
}

.sm-card {
  width: 100%;
  max-width: 640px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  background: #0C0C0E;
  border: 1px solid #222024;
  border-radius: 12px;
  overflow: hidden;
}

.sm-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #222024;
}

.sm-icon {
  flex: none;
  color: var(--light-grey);
}

.sm-input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--pure-white);
  font-family: var(--font-family);
  font-size: 17px;
  outline: none;
}

.sm-input::placeholder {
  color: #9A9AA3;
}

.sm-esc {
  flex: none;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
}

kbd {
  display: inline-block;
  min-width: 22px;
  padding: 2px 6px;
  border: 1px solid #2a282c;
  border-radius: 5px;
  background: var(--secondary-dark);
  color: var(--light-grey);
  font-family: var(--font-family);
  font-size: 11px;
  font-weight: 600;
  text-align: center;
}

.sm-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.sm-group + .sm-group {
  margin-top: 8px;
}

.sm-group-title {
  margin: 0;
  padding: 8px 8px 6px;
  font-family: var(--font-family);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
  color: #9A9AA3;
}

.sm-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border: 1px solid transparent;
  border-radius: 10px;
  cursor: pointer;
}

.sm-item.active {
  background: #161416;
  border-color: #222024;
}

.sm-thumb-wrap {
  position: relative;
  flex: none;
  width: 96px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 60%, var(--primary-dark) 100%);
  border: 1px solid #2a282c;
}

.sm-thumb-wrap--live {
  display: flex;
  align-items: center;
  justify-content: center;
}

.sm-thumb {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sm-duration {
  position: absolute;
  right: 4px;
  bottom: 4px;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.8);
  color: var(--pure-white);
  font-size: 11px;
  font-weight: 600;
}

.sm-thumb-name {
  max-width: 100%;
  padding: 0 6px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.1;
  color: rgba(255, 255, 255, 0.22);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sm-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sm-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--pure-white);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sm-title mark {
  background: rgba(168, 20, 20, 0.35);
  color: var(--pure-white);
  border-radius: 3px;
}

.sm-sub {
  font-size: 13px;
  color: #9A9AA3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sm-enter {
  flex: none;
}

.sm-empty {
  margin: 0;
  padding: 32px 16px;
  text-align: center;
  color: var(--light-grey);
}

.sm-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  border-top: 1px solid #222024;
  font-size: 12px;
  color: #9A9AA3;
}

.sm-hints {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.sm-all {
  padding: 6px 12px;
  border: 1px solid #ffffff80;
  border-radius: 8px;
  background: transparent;
  color: var(--pure-white);
  font-family: var(--font-family);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.sm-enter-active,
.sm-leave-active {
  transition: opacity 0.15s ease;
}

.sm-enter-from,
.sm-leave-to {
  opacity: 0;
}

@media (max-width: 560px) {
  .sm-overlay {
    padding-top: 56px;
  }

  .sm-hints {
    display: none;
  }

  .sm-thumb-wrap {
    width: 80px;
  }
}
</style>
