<script setup lang="ts">
import { ref, computed, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStreamStore } from '../../stores/streamStore'
import BaseButton from '../common/BaseButton.vue'

const router = useRouter()
const route = useRoute()
const store = useStreamStore()
const currentIndex = ref(0)
const slideDir = ref<'left' | 'right'>('right')
const openUnavailablePopup = inject<() => void>('openUnavailablePopup')

const currentChannel = computed(() =>
  store.channels[currentIndex.value] ?? null
)

const visibleChannels = computed(() => {
  const len = store.channels.length
  if (len === 0) return []
  const prev = store.channels[(currentIndex.value - 1 + len) % len]
  const curr = store.channels[currentIndex.value]
  const next = store.channels[(currentIndex.value + 1) % len]
  return [prev, curr, next]
})

function switchTo(index: number) {
  const len = store.channels.length
  let diff = index - currentIndex.value
  if (diff > len / 2) diff -= len
  if (diff < -len / 2) diff += len
  slideDir.value = diff > 0 ? 'right' : 'left'
  currentIndex.value = index
}

function goLive(channel: any) {
  if (channel.name === 'itvt-now') {
    openUnavailablePopup?.()
    return
  }
  router.push('/live/' + channel.name + '?ref=' + encodeURIComponent(route.fullPath))
}

function goPrev() {
  const len = store.channels.length
  const prev = (currentIndex.value - 1 + len) % len
  slideDir.value = 'left'
  currentIndex.value = prev
}

function goNext() {
  const len = store.channels.length
  const next = (currentIndex.value + 1) % len
  slideDir.value = 'right'
  currentIndex.value = next
}

function clickCard(channel: any, idx: number) {
  if (idx === 1) {
    goLive(channel)
    return
  }
  if (idx === 0) goPrev()
  else goNext()
}
</script>

<template>
  <section class="hero">
    <div v-if="!store.channels.length && store.epgLoading" class="hero-skeleton skeleton" role="status" aria-busy="true" aria-label="Ładowanie kanałów" />
    <div class="carousel-wrap">
      <button class="carousel-arrow carousel-arrow--left" aria-label="Poprzedni" @click="goPrev">‹</button>

      <!-- Desktop 3-card carousel -->
      <div class="carousel carousel-desktop">
        <article
          v-for="(channel, idx) in visibleChannels"
          :key="channel.id"
          class="card-wrap"
          :class="{ center: idx === 1 }"
          @click="clickCard(channel, idx)"
        >
          <template v-if="idx === 1">
            <div class="card-body card-body--center">
              <span class="card-header-title">{{ channel.title }}</span>
              <svg class="play-icon" width="48" height="48" viewBox="0 0 24 24" fill="var(--pure-white)">
                <polygon points="6,3 20,12 6,21" />
              </svg>
              <BaseButton variant="primary" label="Oglądaj na żywo" />
            </div>
          </template>
          <template v-else>
            <div class="card-body card-body--side">
              <span class="card-side-title">{{ channel.title }}</span>
            </div>
          </template>
          <p class="card-event">{{ channel.programName }}</p>
        </article>
      </div>

      <!-- Mobile single-card carousel -->
      <div class="carousel carousel-mobile">
        <article :key="currentChannel?.id" class="card-mobile" :class="'slide-' + slideDir">
          <div class="card-body card-body--center" v-if="currentChannel">
            <span class="card-header-title">{{ currentChannel.title }}</span>
            <svg class="play-icon" width="48" height="48" viewBox="0 0 24 24" fill="var(--pure-white)">
              <polygon points="6,3 20,12 6,21" />
            </svg>
            <BaseButton variant="primary" label="Oglądaj na żywo" @click="goLive(currentChannel)" />
          </div>
          <p class="card-event" v-if="currentChannel">{{ currentChannel.programName }}</p>
        </article>
      </div>

      <button class="carousel-arrow carousel-arrow--right" aria-label="Następny" @click="goNext">›</button>
    </div>
    <div class="dots">
      <button
        v-for="(_, i) in store.channels"
        :key="i"
        class="dot"
        :class="{ active: i === currentIndex }"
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

.carousel-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  width: 100%;
}

.carousel {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  height: 400px;
  flex: 1;
  min-width: 0;
}

.card-wrap {
  flex: 1 1 0;
  min-width: 0;
  cursor: pointer;
  z-index: 1;
  position: relative;
  transition: transform 0.45s ease, opacity 0.45s ease;
}

.card-wrap.center {
  z-index: 2;
  transform: scale(1.15);
}

.card-wrap:not(.center) {
  transform: scale(0.85);
  opacity: 0.6;
}

.card-wrap:not(.center):hover {
  opacity: 0.8;
}

.card-wrap.center:hover {
  filter: brightness(1.08);
}

.hero-skeleton {
  height: 260px;
  border-radius: 12px;
  border: 1px solid #2a282c;
  margin-bottom: var(--space-md);
}

.card-body {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  margin-bottom: var(--space-sm);
  min-height: 200px;
  padding: var(--space-md);
}

.card-body--center {
  background: radial-gradient(120% 120% at 20% 10%, #2a1416 0%, var(--secondary-dark) 55%, var(--primary-dark) 100%);
  gap: var(--space-md);
  border: 1px solid #2a282c;
  border-radius: 12px;
}

.card-body--center::before {
  content: 'NA ŻYWO';
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 3px 8px;
  border-radius: 4px;
  background: var(--highlight-red);
  color: var(--pure-white);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.card-body--side {
  background: radial-gradient(120% 120% at 20% 10%, #1d1415 0%, var(--secondary-dark) 60%, var(--primary-dark) 100%);
  gap: 0;
  height: 200px;
  border: 1px solid #2a282c;
  border-radius: 12px;
}

.card-header-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--pure-white);
  text-align: center;
}

.play-icon {
  flex-shrink: 0;
}

.play-icon polygon {
  stroke: var(--pure-white);
  stroke-width: 2;
  stroke-linejoin: round;
}

.card-side-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--light-grey);
  text-align: center;
}

.card-wrap.center .card-event {
  font-size: var(--program-desc-size);
  color: var(--light-grey);
  margin-top: var(--space-sm);
}

.card-event {
  font-size: var(--meta-size);
  color: #9A9AA3;
  margin: 0;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.carousel-mobile {
  display: none;
}

.dots {
  display: flex;
  justify-content: center;
  gap: var(--space-sm);
}

.carousel-arrow {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--light-grey);
  background: transparent;
  color: var(--pure-white);
  font-size: 24px;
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

@keyframes slideInRight {
  from { transform: translateX(60px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
@keyframes slideInLeft {
  from { transform: translateX(-60px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

@media (max-width: 768px) {
  .carousel-wrap {
    gap: 0;
  }

  .carousel-desktop {
    display: none;
  }

  .carousel-mobile {
    display: block;
    flex: 1;
    height: 320px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .card-mobile {
    width: 100%;
    cursor: pointer;
  }

  .card-mobile.slide-right {
    animation: slideInRight 0.3s ease;
  }

  .card-mobile.slide-left {
    animation: slideInLeft 0.3s ease;
  }

  .carousel-arrow {
    width: 32px;
    height: 32px;
    font-size: 20px;
    z-index: 3;
  }
}
</style>
