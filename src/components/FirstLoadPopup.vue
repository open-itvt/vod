<script setup lang="ts">
import { ref, onMounted } from 'vue'

const showPopup = ref(false)
const COOKIE_NAME = 'firstVisited'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? decodeURIComponent(match[2]) : null
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`
}

onMounted(() => {
  if (!getCookie(COOKIE_NAME)) {
    showPopup.value = true
  }
})

function handleAccept() {
  setCookie(COOKIE_NAME, String(Date.now()), 365)
  showPopup.value = false
}
</script>

<template>
  <Teleport to="body">
    <Transition name="popup">
      <div v-if="showPopup" class="popup-overlay">
        <div class="popup-card">
          <h2 class="popup-title">Weryfikacja uprawnień</h2>
          <p class="popup-body">
            Wchodząc na stronę akceptujesz przechowywanie plików cookies oraz danych o przeglądarce i systemie w celu zapewnienia prawidłowego działania serwisu.
          </p>
          <button class="popup-btn" @click="handleAccept">Rozumiem</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Mały pasek na dole zamiast okna na środku ekranu */
.popup-overlay {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99999;
  display: flex;
  padding: 0;
  pointer-events: none;
}

.popup-card {
  pointer-events: auto;
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: 12px var(--space-lg);
  background: #0C0C0E;
  border: none;
  border-top: 1px solid #2a282c;
  border-radius: 0;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.4);
}

.popup-title {
  flex: none;
  font-size: 14px;
  font-weight: 600;
  color: var(--pure-white);
  margin: 0;
}

.popup-body {
  flex: 1;
  font-size: 13px;
  color: var(--light-grey);
  margin: 0;
  line-height: 1.45;
}

.popup-btn {
  flex: none;
  margin-left: auto;
  height: 36px;
  padding: 0 18px;
  border: none;
  border-radius: 8px;
  background: var(--highlight-red);
  color: var(--pure-white);
  font-family: var(--font-family);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.2s;
}

.popup-btn:hover {
  filter: brightness(0.85);
}

@media (max-width: 640px) {
  .popup-card {
    flex-wrap: wrap;
    gap: 6px 12px;
    padding: 12px 14px;
  }

  .popup-body {
    flex-basis: 100%;
    order: 2;
  }

  .popup-title {
    flex: 1;
    order: 1;
  }

  .popup-btn {
    order: 1;
  }
}

/* Przy pojawieniu bez animacji, po zamknięciu pasek zjeżdża w dół */
.popup-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.popup-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .popup-leave-active {
    transition: none;
  }
}
</style>
