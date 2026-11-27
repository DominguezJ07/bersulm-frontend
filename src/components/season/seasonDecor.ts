export type Ornament = 'bow' | 'pumpkin' | 'heart' | 'sparkle' | 'bowtie' | 'ball' | null
export type Strip = 'lights' | 'web' | 'gold-line' | 'tricolor' | null
export type HeroEffect = 'snow' | 'bats' | 'hearts' | 'confetti' | 'sparkles' | 'tricolor-confetti' | null

export const SEASON_DECOR: Record<string, { ornament: Ornament; strip: Strip; hero: HeroEffect }> = {
  original:      { ornament: null,      strip: null,        hero: null },
  'amor-amistad':{ ornament: 'heart',   strip: null,        hero: 'hearts' },
  halloween:     { ornament: 'pumpkin', strip: 'web',       hero: 'bats' },
  navidad:       { ornament: 'bow',     strip: 'lights',    hero: 'snow' },
  'ano-nuevo':   { ornament: 'sparkle', strip: 'gold-line', hero: 'confetti' },
  'dia-padre':   { ornament: 'bowtie',  strip: null,        hero: 'sparkles' },
  seleccion:     { ornament: 'ball',    strip: 'tricolor',  hero: 'tricolor-confetti' },
}

export function getSeasonDecor(key?: string) {
  return SEASON_DECOR[key ?? 'original'] ?? SEASON_DECOR.original
}
