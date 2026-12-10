import type { Category } from '../stores/streamStore'

export interface CategoryGroup {
  name: string
  slug: string
  members: Category[]
}

export interface GroupedCategories {
  groups: CategoryGroup[]
  singles: Category[]
}

/** Słowa, które nie mówią nic o programie (marka, „oglądaj na żywo”, spójniki). */
const STOP = new Set([
  'itvt', 'oglądaj', 'ogladaj', 'żywo', 'zywo', 'live', 'vod', 'na', 'z', 'w', 'i', 'o', 'a', 'to', 'już', 'juz',
  'the', 'of', 'część', 'czesc', 'start', 'dzisiaj',
])

const NON_WORD = /[^\p{L}\p{N}\s]/gu

/** Nazwa bez ozdobników: bez prefiksu „iTVT - … |”, dat, numerów odcinków i emoji. */
export function cleanName(name: string): string {
  let s = name
  const pipe = s.lastIndexOf('|')
  if (pipe >= 0 && s.slice(pipe + 1).trim()) s = s.slice(pipe + 1)
  s = s
    .replace(/\([^)]*\)/g, ' ')
    .replace(/#\s*\d+/g, ' ')
    .replace(/\b\d{1,2}\.\d{1,2}(\.\d{2,4})?\b/g, ' ')
    .replace(NON_WORD, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return s
}

function tokens(name: string): string[] {
  return cleanName(name)
    .toLowerCase()
    .split(' ')
    .filter(t => t.length >= 3 && !STOP.has(t) && !/^\d+$/.test(t))
}

export function slugifyGroup(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const upFirst = (t: string) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t)

function groupLabel(members: Category[], token: string): string {
  const cleaned = members.map(m => cleanName(m.name)).filter(Boolean)
  const counts = new Map<string, number>()
  for (const c of cleaned) counts.set(c, (counts.get(c) ?? 0) + 1)
  // identyczna po oczyszczeniu nazwa u większości członków (np. „Zagrajmy na Luzie” z różnymi datami)
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0]
  if (best && best[1] >= 2 && best[1] >= Math.ceil(members.length / 2)) return upFirst(best[0])
  // inaczej: słowa pierwszej nazwy, które występują w każdej z pozostałych (w tej samej kolejności)
  const lowered = cleaned.map(c => new Set(c.toLowerCase().split(' ')))
  const common = (cleaned[0] ?? '').split(' ').filter(w => lowered.every(set => set.has(w.toLowerCase())))
  if (common.some(w => !STOP.has(w.toLowerCase()))) return upFirst(common.join(' '))
  return upFirst(token)
}

/**
 * Grupuje kategorie o wspólnych znaczących słowach w podkategorie.
 * Zachłannie: bierze słowo występujące w największej liczbie jeszcze nieprzypisanych kategorii (min. 2).
 * Kategorie bez „rodzeństwa” zostają pojedyncze.
 */
export function groupCategories(categories: Category[]): GroupedCategories {
  const toks = categories.map(c => new Set(tokens(c.name)))
  const unassigned = new Set(categories.map((_, i) => i))
  const groups: CategoryGroup[] = []

  for (;;) {
    const cover = new Map<string, number[]>()
    for (const i of unassigned) {
      for (const t of toks[i]) cover.set(t, [...(cover.get(t) ?? []), i])
    }
    let bestToken = ''
    let bestIdx: number[] = []
    for (const [t, idx] of cover) {
      if (idx.length < 2) continue
      if (idx.length > bestIdx.length || (idx.length === bestIdx.length && t.length > bestToken.length)) {
        bestToken = t
        bestIdx = idx
      }
    }
    if (!bestIdx.length) break
    const members = bestIdx.map(i => categories[i])
    const name = groupLabel(members, bestToken)
    groups.push({ name, slug: 'g-' + (slugifyGroup(name) || bestToken), members })
    bestIdx.forEach(i => unassigned.delete(i))
  }

  const singles = categories.filter((_, i) => unassigned.has(i))
  groups.sort((a, b) => a.name.localeCompare(b.name, 'pl'))
  return { groups, singles }
}
