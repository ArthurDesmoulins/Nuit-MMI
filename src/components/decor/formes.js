// Formes SVG partagées par les fantômes (repère 400 × 440).
// Le fantôme classique et le hacker à capuche ont les YEUX AU MÊME ENDROIT :
// c'est ce qui permet la métamorphose au scroll.

export const CORPS_FANTOME =
  'M70 175 C70 98 128 40 200 40 C272 40 330 98 330 175 L333 330 C335 350 346 362 346 382 C346 402 330 408 314 400 C296 391 284 378 264 388 C244 398 238 422 214 422 C190 422 184 392 160 386 C140 381 124 402 100 406 C78 410 54 400 54 380 C54 360 67 350 67 330 Z'

export const CAPUCHE =
  'M200 0 C252 0 300 42 320 112 C334 160 338 200 344 240 C356 300 372 330 378 372 L22 372 C28 330 44 300 56 240 C62 200 66 160 80 112 C100 42 148 0 200 0 Z'

export const VISAGE = 'M200 72 C248 72 288 100 292 152 C296 206 286 252 268 276 L132 276 C114 252 104 206 108 152 C112 100 152 72 200 72 Z'

export const ORDI = 'M88 236 L312 236 L324 410 L76 410 Z'

export const YEUX = [
  { cx: 160, cy: 178 },
  { cx: 240, cy: 178 },
]

// Dégradés des fantômes (haut → bas)
export const DEGRADES = {
  violet: ['#2e2f6b', '#5e509c'],
  rose: ['#6e5aa8', '#e8a5cb'],
  roseInverse: ['#e8a5cb', '#5e509c'],
  marine: ['#2b2c66', '#56489a'],
}
