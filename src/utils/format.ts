/** Usuwa wiodącą emotkę z tytułu (np. „📺 iTVT | …”) — w API jest częścią nazwy, w UI tylko przeszkadza. */
export function cleanTitle(title: string): string {
  return title.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').trim() || title
}

/** Czas trwania w sekundach -> „48:30” / „2:14:05”; 0 lub brak = pusty tekst (transmisja bez nagrania). */
export function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return ''
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? h + ':' : ''}${mm}:${String(s).padStart(2, '0')}`
}

/** „1 nagranie”, „3 nagrania”, „12 nagrań” */
export function pluralVideos(n: number): string {
  const last = n % 10
  const word = n === 1 ? 'nagranie' : last >= 2 && last <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'nagrania' : 'nagrań'
  return `${n} ${word}`
}

/** Obrazek, który się nie załadował, znika — widać szkielet/gradient pod spodem zamiast ikony błędu i tekstu alt. */
export function hideBrokenImage(e: Event): void {
  ;(e.target as HTMLElement).style.visibility = 'hidden'
}
