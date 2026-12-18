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
    <div class="card-thumb">
      <span class="card-thumb-name" aria-hidden="true">{{ channel.title }}</span>
      <span class="card-live">NA ŻYWO</span>
      <div v-if="channel.progress > 0" class="progress-bar">
        <div class="progress-fill" :style="{ width: channel.progress + '%' }" />
      </div>
    </div>
    <div class="card-text">
      <h3 class="card-title">{{ channel.title }}</h3>
      <p class="card-meta">{{ channel.programName }}<span v-if="channel.endLabel" class="card-until"> · do {{ channel.endLabel }}</span></p>
      <p v-if="channel.nextProgram" class="card-next">Następnie: {{ channel.nextProgram }}</p>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  cursor: pointer;
}

.card-thumb {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  overflow: hidden;
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 60%, var(--primary-dark) 100%);
  border: 1px solid #2a282c;
  border-radius: 10px;
  transition: border-color 0.2s ease;
}

.card:hover .card-thumb {
  border-color: #555;
}

.card-thumb-name {
  max-width: 100%;
  font-size: 44px;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
  color: rgba(255, 255, 255, 0.1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-live {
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

.progress-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.15);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--highlight-red);
  transition: width 0.3s ease;
}

.card-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--pure-white);
  margin: 0;
}

.card:hover .card-title {
  text-decoration: underline;
}

.card-meta {
  font-size: 14px;
  color: var(--light-grey);
  margin: 0;
}

.card-until,
.card-next {
  color: #9A9AA3;
}

.card-next {
  font-size: 13px;
  margin: 0;
}

@media (max-width: 560px) {
  .card {
    flex-direction: row;
    align-items: center;
  }

  .card-thumb {
    flex: none;
    width: 140px;
    border-radius: 8px;
  }

  .card-thumb-name {
    font-size: 26px;
  }

  .card-live {
    top: 6px;
    left: 6px;
    padding: 2px 5px;
    font-size: 10px;
  }

  .card-title {
    font-size: 16px;
  }

  .card-meta {
    font-size: 13px;
  }

  .card-next {
    font-size: 12px;
  }
}
</style>
