<script setup lang="ts">
import { computed } from 'vue'
import { useStreamStore } from '../../stores/streamStore'
import StreamCard from './StreamCard.vue'

const store = useStreamStore()

const visibleChannels = computed(() =>
  store.tvChannels.filter(ch => ch.name !== 'itvt-now')
)
</script>

<template>
  <section v-if="visibleChannels.length" class="grid">
    <StreamCard
      v-for="channel in visibleChannels"
      :key="channel.id"
      :channel="channel"
    />
  </section>
  <section v-else-if="store.epgLoading" class="grid" role="status" aria-busy="true" aria-label="Ładowanie kanałów">
    <div v-for="n in 3" :key="n" class="card-skeleton-wrap">
      <div class="card-skeleton skeleton" />
      <div class="skeleton-line skeleton" style="width: 45%" />
      <div class="skeleton-line skeleton" style="width: 80%" />
      <div class="skeleton-line skeleton" style="width: 60%" />
    </div>
  </section>
  <p v-else class="empty">Brak dostępnych kanałów</p>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.card-skeleton-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-line {
  height: 13px;
  border-radius: 6px;
}

.card-skeleton {
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  border: 1px solid #2a282c;
}

.empty {
  text-align: center;
  color: var(--light-grey);
  font-size: 16px;
  padding: var(--space-lg);
  margin: 0;
}
</style>
