<script setup lang="ts">
import { cleanTitle, formatDuration, hideBrokenImage } from '../utils/format'
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStreamStore, type ContentType } from '../stores/streamStore'

const route = useRoute()
const router = useRouter()
const store = useStreamStore()

const sortBy = ref<'name' | 'date'>('name')
const sortDir = ref<'asc' | 'desc'>('asc')
const activeFilter = ref<ContentType | 'all'>('all')

const query = computed(() => (route.query.q as string) ?? '')

watch(query, (q) => {
  store.searchQuery = q
})

function itemSortValue(item: any): number | string {
  if (sortBy.value === 'name') return item.title.toLowerCase()
  return 'releaseTime' in item ? item.releaseTime : 0
}

const filtered = computed(() => {
  const q = query.value.toLowerCase().trim()
  if (!q) return []

  let results = store.searchResults.filter(
    item => item.title.toLowerCase().includes(q) || item.programName.toLowerCase().includes(q)
  )

  if (activeFilter.value !== 'all') {
    results = results.filter(item => item.type === activeFilter.value)
  }

  results.sort((a, b) => {
    const va = itemSortValue(a)
    const vb = itemSortValue(b)
    let cmp: number
    if (typeof va === 'string' && typeof vb === 'string') {
      cmp = va.localeCompare(vb)
    } else {
      cmp = (va as number) - (vb as number)
    }
    return sortDir.value === 'asc' ? cmp : -cmp
  })

  return results
})

function setSort(field: 'name' | 'date') {
  if (sortBy.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = field
    sortDir.value = field === 'name' ? 'asc' : 'desc'
  }
}

const grouped = computed(() => {
  const groups: { label: string; key: string; items: typeof filtered.value }[] = [
    { label: 'Kanały TV', key: 'tv', items: [] },
    { label: 'Programy VOD', key: 'vod', items: [] },
  ]

  for (const item of filtered.value) {
    const g = groups.find(g => g.key === item.type)
    if (g) g.items.push(item)
  }

  return groups.filter(g => g.items.length)
})

function goToItem(item: any) {
  if (item.type === 'vod') {
    router.push(`/vod/${item.programSlug}/${item.part}?ref=` + encodeURIComponent(route.fullPath))
  } else {
    router.push('/live/' + item.name + '?ref=' + encodeURIComponent(route.fullPath))
  }
}
</script>

<template>
  <main class="search-page">
    <template v-if="query">
      <h1 class="search-heading">Wyniki wyszukiwania</h1>

      <div class="filter-bar">
        <div class="sort-group">
          <button
            class="filter-btn"
            :class="{ active: sortBy === 'name' }"
            @click="setSort('name')"
          >Nazwa {{ sortBy === 'name' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}</button>
          <button
            class="filter-btn"
            :class="{ active: sortBy === 'date' }"
            @click="setSort('date')"
          >Data {{ sortBy === 'date' ? (sortDir === 'asc' ? '▲' : '▼') : '' }}</button>
        </div>
        <div class="filter-chips">
          <button
            class="chip"
            :class="{ active: activeFilter === 'all' }"
            @click="activeFilter = 'all'"
          >Wszystkie</button>
          <button
            class="chip"
            :class="{ active: activeFilter === 'tv' }"
            @click="activeFilter = 'tv'"
          >Kanały TV</button>
          <button
            class="chip"
            :class="{ active: activeFilter === 'vod' }"
            @click="activeFilter = 'vod'"
          >Programy VOD</button>
        </div>
      </div>

      <p class="result-count">Wyniki dla "{{ query }}" — {{ filtered.length }}</p>

      <section v-for="group in grouped" :key="group.key" class="result-group">
        <h2 class="group-title">{{ group.label }}</h2>
        <div class="group-list">
          <article
            v-for="item in group.items"
            :key="item.type + '-' + item.id"
            class="result-card"
            @click="goToItem(item)"
          >
            <div class="result-card-body">
              <div class="result-thumb-wrap">
                <img
                  v-if="'thumbnailUrl' in item"
                  :src="item.thumbnailUrl"
                  alt=""
                  class="result-thumb skeleton"
                  loading="lazy"
                  @error="hideBrokenImage"
                />
                <div v-else class="result-thumb result-thumb--live">
                  <span class="result-live">NA ŻYWO</span>
                  <span class="result-thumb-name" aria-hidden="true">{{ item.title }}</span>
                </div>
                <span v-if="'part' in item && item.part" class="result-part">Część {{ item.part }}</span>
                <span v-if="'duration' in item && item.duration" class="result-duration">{{ formatDuration(item.duration) }}</span>
              </div>
              <h3 class="result-card-title">{{ cleanTitle(item.title) }}</h3>
              <p v-if="item.programName !== item.title" class="result-card-program">{{ cleanTitle(item.programName) }}</p>
              <span v-if="'timeRange' in item" class="result-card-time">{{ item.timeRange }}</span>
            </div>
          </article>
        </div>
      </section>

      <p v-if="!filtered.length" class="empty">Brak wyników</p>
    </template>
    <div v-else class="empty-state">
      <p>Wpisz frazę, aby wyszukać programy</p>
    </div>
  </main>
</template>

<style scoped>
.search-page {
  flex: 1;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.search-heading {
  font-size: var(--h1-size);
  font-weight: 700;
  color: var(--pure-white);
  margin: 0;
  text-align: left;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-md);
}

.sort-group {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--secondary-dark);
  border: 1px solid #2a282c;
  border-radius: 10px;
}

.filter-btn {
  padding: 5px 14px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--pure-white);
  font-family: var(--font-family);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.filter-btn.active {
  background: var(--highlight-red);
  color: var(--pure-white);
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  height: 36px;
  padding: 0 14px;
  border: 1px solid #2a282c;
  border-radius: 18px;
  background: var(--secondary-dark);
  color: var(--pure-white);
  font-family: var(--font-family);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.chip:hover {
  border-color: #555;
}

.chip.active {
  border-color: var(--highlight-red);
  background: #2a1416;
}

.result-count {
  font-size: var(--meta-size);
  color: var(--light-grey);
  margin: 0;
}

.result-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.group-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--pure-white);
  margin: 0;
}

.group-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px 16px;
}

.result-card {
  cursor: pointer;
}

.result-card-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.result-thumb-wrap {
  position: relative;
  margin-bottom: 6px;
}

.result-thumb {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #2a282c;
  transition: border-color 0.2s;
}

.result-thumb--live {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 60%, var(--primary-dark) 100%);
}

.result-thumb-name {
  max-width: 100%;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
  color: rgba(255, 255, 255, 0.12);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-live {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 7px;
  border-radius: 4px;
  background: var(--highlight-red);
  color: var(--pure-white);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.result-card:hover .result-thumb {
  border-color: #555;
}

.result-card:hover .result-card-title {
  text-decoration: underline;
}

.result-part {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 2px 7px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 4px;
  background: rgba(15, 15, 17, 0.7);
  color: var(--pure-white);
  font-size: 11px;
  font-weight: 600;
}

.result-duration {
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

.result-card-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--pure-white);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-card-program {
  font-size: 12px;
  color: #9A9AA3;
  margin: 0;
}

.result-card-time {
  font-size: 12px;
  color: #9A9AA3;
}

.empty {
  text-align: center;
  color: var(--light-grey);
  padding: var(--space-lg);
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: var(--light-grey);
}

@media (max-width: 768px) {
  .group-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 12px;
  }
}
</style>
