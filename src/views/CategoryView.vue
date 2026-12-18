<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStreamStore } from '../stores/streamStore'
import { groupCategories } from '../utils/groupCategories'
import { cleanTitle, formatDuration, hideBrokenImage, pluralVideos } from '../utils/format'

const route = useRoute()
const router = useRouter()
const store = useStreamStore()

const catFilter = ref('all')
const sortBy = ref<'name' | 'date'>('name')
const sortDir = ref<'asc' | 'desc'>('asc')

const slug = computed(() => route.params.slug as string)

const FEATURED_SLUGS = ['itvt', 'oliwier-stream', 'retro-time']

const isAll = computed(() => slug.value === 'all')
const isOther = computed(() => slug.value === 'other')

const otherCategories = computed(() =>
  store.categories.filter(c => !FEATURED_SLUGS.includes(c.slug))
)

// „Inne”: kategorie o wspólnych słowach w nazwie łączą się w podkategorie (/category/g-<nazwa>)
const grouped = computed(() => groupCategories(otherCategories.value))
const group = computed(() => grouped.value.groups.find(g => g.slug === slug.value) ?? null)

function countItems(names: string[]): number {
  return names.reduce((n, name) => n + store.itemsByCategory(name).length, 0)
}

const category = computed(() => {
  if (group.value) return { name: group.value.name, slug: group.value.slug }
  if (isAll.value) return { name: 'Wszystkie kategorie', slug: 'all' }
  if (isOther.value) return { name: 'Inne', slug: 'other' }
  return store.categories.find(c => c.slug === slug.value) ?? null
})

const items = computed(() => {
  if (isOther.value) return []
  if (!category.value) return []

  let results = isAll.value
    ? (catFilter.value === 'all' ? store.vodItems : store.itemsByCategory(catFilter.value)).map(v => ({ ...v, type: 'vod' as const }))
    : group.value
      ? [...new Map(group.value.members.flatMap(m => store.itemsByCategory(m.name)).map(v => [v.id, v])).values()]
      : store.itemsByCategory(category.value.name)

  results.sort((a, b) => {
    let cmp = 0
    if (sortBy.value === 'name') {
      cmp = a.title.localeCompare(b.title)
    } else if (sortBy.value === 'date') {
      cmp = a.releaseTime - b.releaseTime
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

function goToItem(item: { programSlug: string; part: number }) {
  router.push(`/vod/${item.programSlug}/${item.part}?ref=` + encodeURIComponent(route.fullPath))
}
</script>

<template>
  <main class="category-page">
    <template v-if="category && !isOther">
      <router-link v-if="group" to="/category/other" class="back-link">← Inne kategorie</router-link>
      <h1 class="page-heading">{{ category.name }}</h1>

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
      </div>

      <div v-if="isAll" class="filter-chips" role="group" aria-label="Filtr kategorii">
        <button class="chip" :class="{ active: catFilter === 'all' }" @click="catFilter = 'all'">Wszystkie</button>
        <button
          v-for="c in store.categories"
          :key="c.slug"
          class="chip"
          :class="{ active: catFilter === c.name }"
          @click="catFilter = c.name"
        >{{ c.name }}</button>
      </div>

      <p class="item-count">Liczba wyników: {{ items.length }}</p>

      <div v-if="store.vodLoading && !items.length" class="items-grid" role="status" aria-busy="true" aria-label="Ładowanie nagrań">
        <div v-for="n in 8" :key="n" class="item-card">
          <div class="item-thumb skeleton" />
        </div>
      </div>

      <div class="items-grid">
        <article
          v-for="item in items"
          :key="item.id"
          class="item-card"
          @click="goToItem(item)"
        >
          <div class="item-card-body">
            <div class="item-thumb-wrap">
              <img
                :src="item.thumbnailUrl"
                alt=""
                class="item-thumb skeleton"
                loading="lazy"
                @error="hideBrokenImage"
              />
              <span v-if="item.part" class="item-part">Część {{ item.part }}</span>
              <span v-if="item.duration" class="item-duration">{{ formatDuration(item.duration) }}</span>
            </div>
            <h3 class="item-title">{{ cleanTitle(item.title) }}</h3>
            <p v-if="item.programName !== item.title" class="item-program">{{ cleanTitle(item.programName) }}</p>
          </div>
        </article>
      </div>

      <p v-if="!items.length && !store.vodLoading" class="empty">Brak wyników</p>
    </template>

    <template v-else-if="isOther">
      <h1 class="page-heading">Inne kategorie</h1>
      <p class="item-count">Pozostałe kategorie ({{ grouped.groups.length + grouped.singles.length }})</p>
      <div class="other-grid">
        <router-link
          v-for="g in grouped.groups"
          :key="g.slug"
          :to="`/category/${g.slug}`"
          class="other-card"
        >
          <div class="other-thumb">
            <span class="other-fallback">{{ g.name }}</span>
          </div>
          <span class="other-name">{{ g.name }}</span>
          <span class="other-count">{{ pluralVideos(countItems(g.members.map(m => m.name))) }}</span>
        </router-link>
        <router-link
          v-for="cat in grouped.singles"
          :key="cat.slug"
          :to="`/category/${cat.slug}`"
          class="other-card"
        >
          <div class="other-thumb">
            <span class="other-fallback">{{ cat.name }}</span>
          </div>
          <span class="other-name">{{ cat.name }}</span>
          <span class="other-count">{{ pluralVideos(store.itemsByCategory(cat.name).length) }}</span>
        </router-link>
      </div>
      <p v-if="!otherCategories.length" class="empty">Brak innych kategorii</p>
    </template>

    <p v-else class="empty">Nie znaleziono kategorii</p>
  </main>
</template>

<style scoped>
.category-page {
  flex: 1;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.page-heading {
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

.item-count {
  font-size: var(--meta-size);
  color: var(--light-grey);
  margin: 0;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px 16px;
}

.item-card {
  cursor: pointer;
}

.item-card-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-thumb-wrap {
  position: relative;
  margin-bottom: 6px;
}

.item-thumb {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #2a282c;
  transition: border-color 0.2s;
}

.item-card:hover .item-thumb {
  border-color: #555;
}

.item-card:hover .item-title {
  text-decoration: underline;
}

.item-part {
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

.item-duration {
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

.item-title {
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

.item-program {
  font-size: 12px;
  color: #9A9AA3;
  margin: 0;
}

.back-link {
  align-self: flex-start;
  font-size: 13px;
  color: var(--light-grey);
  text-decoration: none;
}

.back-link:hover {
  color: var(--pure-white);
}

.other-count {
  font-size: 13px;
  color: #9A9AA3;
}

.empty {
  text-align: center;
  color: var(--light-grey);
  padding: var(--space-lg);
}

.other-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px 16px;
}

.other-card {
  color: inherit;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  text-decoration: none;
}

.other-card:hover .other-thumb {
  border-color: #555;
}

.other-card:hover .other-name {
  text-decoration: underline;
}

.other-thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  padding: 12px;
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 60%, var(--primary-dark) 100%);
  border: 1px solid #2a282c;
  border-radius: 10px;
  transition: border-color 0.2s;
}

.other-fallback {
  max-width: 100%;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.15;
  text-align: center;
  color: rgba(255, 255, 255, 0.12);
}

.other-name {
  font-size: var(--channel-title-size);
  font-weight: 600;
  color: var(--pure-white);
}

@media (max-width: 768px) {
  .items-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 12px;
  }

  .other-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
