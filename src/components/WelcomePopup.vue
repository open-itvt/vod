<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{ done: [] }>()

const showPopup = ref(false)
const COOKIE_NAME = 'iVodRel'
const COOKIE_VALUE = '1.2.0'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? decodeURIComponent(match[2]) : null
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`
}

onMounted(() => {
  if (getCookie(COOKIE_NAME) !== COOKIE_VALUE) {
    showPopup.value = true
  } else {
    emit('done') // modal już widziany: od razu pokaż pasek cookies (jeśli jeszcze nie zaakceptowany)
  }
})

function handleClose() {
  setCookie(COOKIE_NAME, COOKIE_VALUE, 365)
  showPopup.value = false
  emit('done')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="welcome">
      <div v-if="showPopup" class="welcome-overlay">
        <div class="welcome-card">
          <div class="welcome-badge">Nowość</div>
          <h1 class="welcome-title">Nowy wygląd iVOD!</h1>
          <p class="welcome-sub">
            Przeprojektowaliśmy stronę główną i kategorie, a nagrania iTVT obejrzysz teraz we wbudowanym odtwarzaczu.
          </p>

          <div class="welcome-features">
            <div class="feature">
              <div class="feature-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></div>
              <div class="feature-text">
                <strong>Nowy układ strony</strong>
                <span>Kanał na żywo z ramówką dnia, karty kanałów i czytelniejsze kategorie</span>
              </div>
            </div>
            <div class="feature">
              <div class="feature-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
              <div class="feature-text">
                <strong>Ramówka pod ręką</strong>
                <span>Zobacz, co leci teraz i co będzie dalej na kanale</span>
              </div>
            </div>
            <div class="feature">
              <div class="feature-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg></div>
              <div class="feature-text">
                <strong>Wybór jakości obrazu</strong>
                <span>720p, 480p i 240p — dopasuj do swojego łącza</span>
              </div>
            </div>
            <div class="feature">
              <div class="feature-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg></div>
              <div class="feature-text">
                <strong>VOD iTVT w naszym odtwarzaczu</strong>
                <span>Nagrania z kanałów iTVT Poland Group bez przejścia na Odysee</span>
              </div>
            </div>
            <div class="feature">
              <div class="feature-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg></div>
              <div class="feature-text">
                <strong>Kategorie z filtrem</strong>
                <span>Sortowanie po nazwie i dacie, czas trwania na miniaturach</span>
              </div>
            </div>
            <div class="feature">
              <div class="feature-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div>
              <div class="feature-text">
                <strong>Płynniejsze ładowanie</strong>
                <span>Szkielety zamiast pustych miejsc i automatyczne wznawianie po zerwaniu</span>
              </div>
            </div>
          </div>

          <ul class="welcome-chips" aria-label="Dodatkowo">
              <li class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span>Tryb ciemny</span></li>
              <li class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg><span>Telefon i komputer</span></li>
              <li class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><span>Wyszukiwarka</span></li>
              <li class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/></svg><span>Zostawiliśmy wsparcie Odysee</span></li>
              </ul>

          <button class="welcome-btn" @click="handleClose">Rozumiem, zaczynajmy!</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.welcome-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  z-index: 100001;
  padding: var(--space-lg);
  overflow-y: auto;
}

.welcome-card {
  background: var(--secondary-dark);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius);
  padding: var(--space-lg);
  max-width: 680px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  margin-top: 40px;
  margin-bottom: 40px;
}

.welcome-badge {
  align-self: flex-start;
  padding: 4px 12px;
  border-radius: 20px;
  background: var(--highlight-red);
  color: var(--pure-white);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.welcome-title {
  font-size: var(--h1-size);
  font-weight: 700;
  color: var(--pure-white);
  margin: 0;
}

.welcome-sub {
  font-size: var(--program-desc-size);
  color: var(--light-grey);
  margin: 0;
  line-height: 1.6;
}

.welcome-features {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-md);
  padding: var(--space-md) 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.feature {
  display: flex;
  gap: var(--space-md);
  align-items: flex-start;
}

.feature-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background: rgba(168, 20, 20, 0.15);
  color: var(--highlight-red);
}

.feature-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.feature-text strong {
  font-size: 15px;
  color: var(--pure-white);
}

.feature-text span {
  font-size: var(--meta-size);
  color: var(--light-grey);
  line-height: 1.5;
}

.welcome-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid #2a282c;
  border-radius: 16px;
  background: var(--primary-dark);
  color: var(--light-grey);
  font-size: 13px;
}

.chip svg {
  color: var(--highlight-red);
}

@media (max-width: 560px) {
  .welcome-features {
    grid-template-columns: 1fr;
  }
}

.welcome-btn {
  padding: 14px 24px;
  border: none;
  border-radius: var(--radius);
  background: var(--highlight-red);
  color: var(--pure-white);
  font-family: var(--font-family);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.2s;
}

.welcome-btn:hover {
  filter: brightness(0.85);
}

.welcome-enter-active,
.welcome-leave-active {
  transition: opacity 0.35s ease;
}

.welcome-enter-from,
.welcome-leave-to {
  opacity: 0;
}
</style>
