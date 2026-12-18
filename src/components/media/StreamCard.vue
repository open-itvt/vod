<script setup lang="ts">
import { inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import type { Channel } from '../../stores/streamStore'

defineProps<{
  channel: Channel
}>()

const router = useRouter()
const route = useRoute()
const openUnavailablePopup = inject<() => void>('openUnavailablePopup')

function goLive(channel: Channel) {
  if (channel.name === 'itvt-now') {
    openUnavailablePopup?.()
    return
  }
  router.push('/live/' + channel.name + '?ref=' + encodeURIComponent(route.fullPath))
}
</script>

<template>
  <article class="card" @click="goLive(channel)">
    <h3 class="card-title">{{ channel.title }}</h3>
    <div v-if="channel.progress > 0" class="progress-bar">
      <div class="progress-fill" :style="{ width: channel.progress + '%' }" />
    </div>
    <p class="card-meta">{{ channel.timeRange }} — {{ channel.programName }}</p>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  min-height: 168px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: var(--space-md);
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 60%, var(--primary-dark) 100%);
  border: 1px solid #2a282c;
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.card::before {
  content: 'NA ŻYWO';
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 3px 7px;
  border-radius: 4px;
  background: var(--highlight-red);
  color: var(--pure-white);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.card:hover {
  border-color: #555;
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--pure-white);
  margin: 0 0 var(--space-sm);
}

.progress-bar {
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 2px;
  margin-bottom: var(--space-sm);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--highlight-red);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.card-meta {
  font-size: 14px;
  color: var(--light-grey);
  margin: 0;
}
</style>
