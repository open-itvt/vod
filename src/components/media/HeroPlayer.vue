<script setup lang="ts">
import { ref, computed, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStreamStore } from '../../stores/streamStore'
import BaseButton from '../common/BaseButton.vue'

const router = useRouter()
const route = useRoute()
const store = useStreamStore()
const currentIndex = ref(0)
const openUnavailablePopup = inject<() => void>('openUnavailablePopup')

const currentChannel = computed(() =>
  store.channels[currentIndex.value] ?? null
)

// ramówka wybranego kanału (store trzyma ją w tej samej kolejności co kanały)
const currentEpg = computed(() => store.rawEpg[currentIndex.value] ?? null)

function hhmm(iso: string): string {
  const d = new Date(iso)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

const currentProgram = computed(() => {
  const now = Date.now()
  return currentEpg.value?.epg?.find(p => new Date(p.start).getTime() <= now && new Date(p.end).getTime() > now) ?? null
})

// reszta dzisiejszej ramówki: programy, które jeszcze się nie zaczęły i startują dziś (bez wypełniaczy)
const upcoming = computed(() => {
  const now = Date.now()
  const today = new Date().toDateString()
  return (currentEpg.value?.epg ?? [])
    .filter(p => !p._virtual && new Date(p.start).getTime() > now && new Date(p.start).toDateString() === today)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 4)
})

const programDescription = computed(() => currentProgram.value?.description?.trim() || '')

const startLabel = computed(() => (currentProgram.value ? hhmm(currentProgram.value.start) : ''))

const minutesLeft = computed(() => {
  const end = currentChannel.value?.programEnd
  if (!end) return ''
  const m = Math.max(0, Math.round((end - Date.now()) / 60000))
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`
})

function goLive(channel: any) {
  if (channel.name === 'itvt-now') {
    openUnavailablePopup?.()
    return
  }
  router.push('/live/' + channel.name + '?ref=' + encodeURIComponent(route.fullPath))
}

function goPrev() {
  const len = store.channels.length
  currentIndex.value = (currentIndex.value - 1 + len) % len
}

function goNext() {
  const len = store.channels.length
  currentIndex.value = (currentIndex.value + 1) % len
}

function switchTo(index: number) {
  currentIndex.value = index
}
</script>

<template>
  <section class="hero">
    <div v-if="!store.channels.length && store.epgLoading" class="hero-skeleton-row" role="status" aria-busy="true" aria-label="Ładowanie kanałów">
      <div class="hero-skeleton skeleton" />
      <div class="hero-skeleton hero-skeleton--aside skeleton" />
    </div>
    <div v-if="currentChannel" class="carousel-wrap">
      <button v-if="store.channels.length > 1" class="carousel-arrow carousel-arrow--left" aria-label="Poprzedni" @click="goPrev">‹</button>

      <div class="carousel carousel-desktop">
        <article :key="currentChannel.id" class="card-wrap center" @click="goLive(currentChannel)">
          <div class="card-body card-body--center">
            <svg class="play-icon" width="52" height="52" viewBox="0 0 24 24" fill="var(--pure-white)" aria-hidden="true">
              <polygon points="6,3 20,12 6,21" />
            </svg>
            <div class="card-info">
              <div class="card-badge-row">
                <span class="live-badge">NA ŻYWO</span>
                <span class="card-header-title">{{ currentChannel.title }}</span>
              </div>
              <h1 class="card-event">{{ currentChannel.programName }}</h1>
              <p v-if="programDescription" class="card-desc">{{ programDescription }}</p>
              <div v-if="currentChannel.progress > 0 && !currentProgram?._virtual" class="card-progress">
                <span>{{ startLabel }}</span>
                <div class="progress-bar"><div class="progress-fill" :style="{ width: currentChannel.progress + '%' }" /></div>
                <span>{{ currentChannel.endLabel }}<template v-if="minutesLeft"> · do końca {{ minutesLeft }}</template></span>
              </div>
              <BaseButton class="hero-btn" variant="primary" label="Oglądaj na żywo" />
            </div>
          </div>
        </article>

        <aside class="hero-upcoming">
          <h2 class="hero-upcoming-title">Dzisiaj też na {{ currentChannel.title.toUpperCase() }}</h2>
          <p v-if="!upcoming.length" class="hero-upcoming-empty">Brak zaplanowanych programów na dziś.</p>
          <div v-for="p in upcoming" :key="p.id" class="hero-upcoming-item">
            <span class="hero-upcoming-time">{{ hhmm(p.start) }}</span>
            <div class="hero-upcoming-text">
              <div class="hero-upcoming-name">{{ p.title }}</div>
              <div class="hero-upcoming-cat">{{ p.category?.name }}</div>
            </div>
          </div>
        </aside>
      </div>

      <button v-if="store.channels.length > 1" class="carousel-arrow carousel-arrow--right" aria-label="Następny" @click="goNext">›</button>
    </div>
    <div v-if="store.channels.length > 1" class="dots">
      <button
        v-for="(_, i) in store.channels"
        :key="i"
        class="dot"
        :class="{ active: i === currentIndex }"
        :aria-label="'Kanał ' + (i + 1)"
        @click="switchTo(i)"
      />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  width: 100%;
}

.hero-skeleton-row {
  display: flex;
  gap: 16px;
}

.hero-skeleton {
  flex: 2 1 0;
  height: 330px;
  border-radius: 12px;
  border: 1px solid #2a282c;
}

.carousel-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  width: 100%;
}

.carousel {
  display: flex;
  align-items: stretch;
  gap: 16px;
  flex: 1;
  min-width: 0;
}

.card-wrap {
  flex: 2 1 0;
  min-width: 0;
  cursor: pointer;
  display: flex;
}

.card-wrap.center:hover .card-body {
  border-color: #555;
}

.card-body {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 330px;
  overflow: hidden;
  border-radius: 12px;
  transition: border-color 0.2s;
}

.card-body--center {
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 55%, var(--primary-dark) 100%);
  border: 1px solid #2a282c;
}

.play-icon {
  position: absolute;
  left: 50%;
  top: 36%;
  transform: translate(-50%, -50%);
}

.play-icon polygon {
  stroke: var(--pure-white);
  stroke-width: 2;
  stroke-linejoin: round;
}

.card-info {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 24px;
  background: linear-gradient(180deg, rgba(15, 15, 17, 0) 0%, rgba(15, 15, 17, 0.9) 55%);
}

.card-badge-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.live-badge {
  padding: 4px 8px;
  border-radius: 4px;
  background: var(--highlight-red);
  color: var(--pure-white);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.card-header-title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--light-grey);
}

.card-event {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.15;
  color: var(--pure-white);
  text-align: left;
}

.card-desc {
  margin: 0;
  max-width: 560px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--light-grey);
  text-align: left;
}

.card-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  font-size: 12px;
  color: var(--light-grey);
}

.progress-bar {
  flex: 1;
  max-width: 280px;
  height: 3px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.15);
}

.progress-fill {
  height: 100%;
  border-radius: 2px;
  background: var(--highlight-red);
}

.hero-upcoming {
  flex: 1 1 0;
  min-width: 0;
  padding: 18px 20px;
  background: var(--secondary-dark);
  border: 1px solid #2a282c;
  border-radius: 12px;
}

.hero-upcoming-title {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--light-grey);
}

.hero-upcoming-empty {
  margin: 0;
  padding: 10px 0;
  border-top: 1px solid #2a282c;
  font-size: 13px;
  color: #9A9AA3;
}

.hero-upcoming-item {
  display: flex;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid #2a282c;
}

.hero-upcoming-time {
  flex: none;
  width: 44px;
  font-size: 13px;
  font-weight: 600;
  color: var(--pure-white);
}

.hero-upcoming-text {
  min-width: 0;
}

.hero-upcoming-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--pure-white);
}

.hero-upcoming-cat {
  margin-top: 2px;
  font-size: 12px;
  color: #9A9AA3;
}

.dots {
  display: flex;
  justify-content: center;
  gap: var(--space-sm);
  margin-top: var(--space-md);
}

.carousel-arrow {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--light-grey);
  background: transparent;
  color: var(--pure-white);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.carousel-arrow:hover {
  background: var(--highlight-red);
  border-color: var(--highlight-red);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: none;
  background: #555;
  cursor: pointer;
  padding: 0;
  transition: background 0.2s;
}

.dot.active {
  background: var(--highlight-red);
}

@media (max-width: 900px) {
  .hero-skeleton-row {
    flex-direction: column;
  }

  .hero-skeleton {
    flex: none;
  }

  .carousel {
    flex-direction: column;
  }

  .card-wrap {
    flex: none;
  }
}

@media (max-width: 768px) {
  .carousel-wrap {
    gap: 0;
  }

  .carousel-arrow {
    display: none;
  }

  .card-body {
    min-height: 264px;
  }

  .card-info {
    padding: 20px;
    gap: 10px;
  }

  .card-event {
    font-size: 22px;
  }

  .card-desc {
    display: none;
  }

  .play-icon {
    width: 44px;
    height: 44px;
    top: 34%;
  }

  .hero-upcoming {
    padding: 16px 16px 4px;
  }

  .hero-upcoming-title {
    font-size: 12px;
    margin-bottom: 6px;
  }
}

.hero-btn {
  padding: 10px 20px;
  font-size: 14px;
}
.hero-skeleton--aside {
  flex: 1 1 0;
}

@media (max-width: 768px) {
  .hero-skeleton {
    height: 264px;
  }

  .hero-skeleton--aside {
    height: 140px;
  }
}
</style>
