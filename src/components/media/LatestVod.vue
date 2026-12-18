<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { VodItem } from '../../stores/streamStore'
import { cleanTitle, formatDuration, hideBrokenImage } from '../../utils/format'

const props = defineProps<{ items: VodItem[]; loading?: boolean }>()

// Siatka dopasowuje się do szerokości; pokazujemy tyle kart, ile mieści się w PEŁNYCH rzędach (max 2 rzędy)
const ROWS = 2
const grid = ref<HTMLElement | null>(null)
const cols = ref(3)

function measure() {
  const el = grid.value
  if (!el) return
  const n = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length
  if (n > 0) cols.value = n
}

const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
watch(grid, (el, prev) => {
  if (prev) ro?.unobserve(prev)
  if (el) {
    ro?.observe(el)
    measure()
  }
})
onBeforeUnmount(() => ro?.disconnect())

const visible = computed(() => {
  const n = Math.min(props.items.length, cols.value * ROWS)
  return props.items.slice(0, n >= cols.value ? Math.floor(n / cols.value) * cols.value : n)
})

const route = useRoute()

function link(item: VodItem): string {
  return `/vod/${item.programSlug}/${item.part}?ref=` + encodeURIComponent(route.fullPath)
}

function formatDate(releaseTime: number): string {
  if (!releaseTime) return ''
  return new Date(releaseTime * 1000).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<template>
  <div v-if="loading" ref="grid" class="latest-grid" role="status" aria-busy="true" aria-label="Ładowanie nagrań">
    <div v-for="n in cols" :key="n" class="latest-card">
      <div class="latest-thumb skeleton" />
      <div class="latest-skeleton-line skeleton" style="width: 85%" />
      <div class="latest-skeleton-line skeleton" style="width: 50%" />
    </div>
  </div>
  <div v-else ref="grid" class="latest-grid">
    <router-link v-for="item in visible" :key="item.claimId" :to="link(item)" class="latest-card">
      <div class="latest-thumb-wrap">
        <img :src="item.thumbnailUrl" alt="" class="latest-thumb skeleton" loading="lazy" @error="hideBrokenImage" />
        <span v-if="item.duration" class="latest-duration">{{ formatDuration(item.duration) }}</span>
      </div>
      <h3 class="latest-title">{{ cleanTitle(item.title) }}</h3>
      <p v-if="item.programName !== item.title" class="latest-program">{{ cleanTitle(item.programName) }}</p>
      <span class="latest-meta">
        <template v-if="item.part">Część {{ item.part }}</template>
        <template v-if="item.part && item.releaseTime"> · </template>
        <template v-if="item.releaseTime">{{ formatDate(item.releaseTime) }}</template>
      </span>
    </router-link>
  </div>
</template>

<style scoped>
.latest-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px 16px;
}

.latest-card {
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-decoration: none;
}

.latest-skeleton-line {
  height: 13px;
  border-radius: 6px;
}

.latest-thumb-wrap {
  position: relative;
  margin-bottom: 6px;
}

.latest-thumb {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #2a282c;
  transition: border-color 0.2s;
}

.latest-card:hover .latest-thumb {
  border-color: #555;
}

.latest-card:hover .latest-title {
  text-decoration: underline;
}

.latest-duration {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.8);
  color: var(--pure-white);
  font-size: 12px;
  font-weight: 600;
}

.latest-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--pure-white);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.latest-program {
  margin: 0;
  font-size: 13px;
  color: var(--light-grey);
}

.latest-meta {
  font-size: 13px;
  color: #9A9AA3;
}

@media (max-width: 560px) {
  .latest-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 12px;
  }

  .latest-title {
    font-size: 13px;
  }
}
</style>
