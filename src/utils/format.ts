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
