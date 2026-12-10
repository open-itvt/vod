<script setup lang="ts">
import { ref, computed, inject, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const PLAYER_ORIGIN = 'https://player-itv.itvt.xyz'

const route = useRoute()
const router = useRouter()
const openUnavailablePopup = inject<() => void>('openUnavailablePopup')
const loaded = ref(false)
const frame = ref<HTMLIFrameElement | null>(null)

const name = computed(() => (route.params.name as string | undefined) ?? '')
const backPath = computed(() => (route.query.ref as string) || '/')

// Kolor akcentu playera = czerwień iVOD (zmienna motywu), żeby embed pasował do strony.
function accentHex(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--highlight-red').trim()
  return /^#[0-9a-f]{6}$/i.test(v) ? v.slice(1) : 'A81414'
}

// Adres iframe ustalamy RAZ (przy wejściu). Dalsza zmiana kanału idzie przez postMessage,
// więc iframe się nie przeładowuje i pełny ekran nie jest zamykany.
const playerUrl =
  name.value === 'itvt-now'
    ? null
    : `${PLAYER_ORIGIN}/?${name.value ? `channel=${encodeURIComponent(name.value)}&` : ''}accent=${accentHex()}`

// kanał, który właśnie zgłosił player — żeby nie odsyłać go z powrotem
let reported = ''

function onMessage(e: MessageEvent) {
  if (e.origin !== PLAYER_ORIGIN || e.source !== frame.value?.contentWindow) return
  const d = e.data as { source?: string; type?: string; channel?: string } | null
  if (d?.source !== 'itv-player' || d.type !== 'state' || typeof d.channel !== 'string') return
  if (d.channel === name.value) return
  reported = d.channel
  router.replace({ name: 'live', params: { name: d.channel }, query: route.query })
}

watch(name, (next) => {
  if (!next || next === reported || next === 'itvt-now') {
    reported = ''
    return
  }
  frame.value?.contentWindow?.postMessage({ type: 'channel', slug: next }, PLAYER_ORIGIN)
})

onMounted(() => {
  window.addEventListener('message', onMessage)
  if (name.value === 'itvt-now') {
    openUnavailablePopup?.()
    router.replace(backPath.value)
  }
})

onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<template>
  <div v-if="playerUrl" class="live-container">
    <div v-if="!loaded" class="live-loader" />
    <iframe
      ref="frame"
      :src="playerUrl"
      class="live-iframe"
      :class="{ loaded }"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowfullscreen
      sandbox="allow-scripts allow-same-origin allow-forms"
      referrerpolicy="no-referrer"
      @load="loaded = true"
    />
  </div>
</template>

<style scoped>
.live-container {
  flex: 1;
  position: relative;
  background: #000;
}

.live-loader {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 150px;
  height: 30px;
  background:
    linear-gradient(#A81414 50%,#0000 0),
    linear-gradient(#0000 50%,#A81414 0),
    linear-gradient(#A81414 50%,#0000 0),
    linear-gradient(#0000 50%,#A81414 0),
    linear-gradient(#A81414 50%,#0000 0),
    linear-gradient(#0000 50%,#A81414 0)
    #333;
  background-size: calc(100%/6 + 1px) 200%;
  background-repeat: no-repeat;
  border-radius: 6px;
  animation: l12 1.5s infinite;
  z-index: 1;
}

@keyframes l12 {
  0%     { background-position: calc(0*100%/5) 100%,calc(1*100%/5)   0%,calc(2*100%/5) 100%,calc(3*100%/5)   0%,calc(4*100%/5) 100%,calc(5*100%/5)   0% }
  16.67% { background-position: calc(0*100%/5)   0%,calc(1*100%/5)   0%,calc(2*100%/5) 100%,calc(3*100%/5)   0%,calc(4*100%/5) 100%,calc(5*100%/5)   0% }
  33.33% { background-position: calc(0*100%/5)   0%,calc(1*100%/5) 100%,calc(2*100%/5) 100%,calc(3*100%/5)   0%,calc(4*100%/5) 100%,calc(5*100%/5)   0% }
  50%    { background-position: calc(0*100%/5)   0%,calc(1*100%/5) 100%,calc(2*100%/5)   0%,calc(3*100%/5)   0%,calc(4*100%/5) 100%,calc(5*100%/5)   0% }
  66.67% { background-position: calc(0*100%/5)   0%,calc(1*100%/5) 100%,calc(2*100%/5)   0%,calc(3*100%/5) 100%,calc(4*100%/5) 100%,calc(5*100%/5)   0% }
  83.33% { background-position: calc(0*100%/5)   0%,calc(1*100%/5) 100%,calc(2*100%/5)   0%,calc(3*100%/5) 100%,calc(4*100%/5)   0%,calc(5*100%/5)   0% }
  100%   { background-position: calc(0*100%/5)   0%,calc(1*100%/5) 100%,calc(2*100%/5)   0%,calc(3*100%/5) 100%,calc(4*100%/5)   0%,calc(5*100%/5) 100% }
}

.live-iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: none;
  opacity: 0;
  transition: opacity 0.4s ease;
}

.live-iframe.loaded {
  opacity: 1;
}



</style>
