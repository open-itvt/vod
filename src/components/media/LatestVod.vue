<script setup lang="ts">
import { useRoute } from 'vue-router'
import type { VodItem } from '../../stores/streamStore'

defineProps<{ items: VodItem[] }>()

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
  <div class="latest-grid">
    <router-link v-for="item in items" :key="item.claimId" :to="link(item)" class="latest-card">
      <img :src="item.thumbnailUrl" :alt="item.title" class="latest-thumb" loading="lazy" />
      <h3 class="latest-title">{{ item.title }}</h3>
      <p class="latest-program">{{ item.programName }}</p>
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
  grid-template-columns: repeat(3, minmax(0, 300px));
  gap: var(--space-md);
}

.latest-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px;
  background: var(--primary-dark);
  border-radius: var(--radius);
  text-decoration: none;
  transition: filter 0.2s;
}

.latest-card:hover {
  filter: brightness(1.1);
}

.latest-thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: calc(var(--radius) - 2px);
  margin-bottom: 6px;
  background: #000;
}

.latest-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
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
  font-size: 12px;
  color: var(--disabled-grey);
}

@media (max-width: 900px) {
  .latest-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .latest-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-sm);
  }

  .latest-card {
    padding: 8px;
  }

  .latest-title {
    font-size: 13px;
  }
}
</style>
