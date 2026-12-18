<script setup lang="ts">
import type { Oil, BottleShape } from '~/composables/useOils'

/**
 * NARANGA bottles, drawn as SVG so every oil / size / colour is generated.
 *  jerry   – PET jar with side grip handle (cooking oils)
 *  tall    – tapered glass bottle with tall cap & vertical wordmark (cooking oils)
 *  capsule – soft pill-shaped bottle with textured white cap (virgin / skin)
 */
const props = defineProps<{ oil: Oil; size: number; shape?: BottleShape }>()
const shape = computed<BottleShape>(() => props.shape ?? props.oil.shapes[0])
const id = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '')
const cx = 120
const B = 392 // bottom

const label = computed(() => props.oil.short.charAt(0) + props.oil.short.slice(1).toLowerCase())

const jerry = computed(() => {
  const bw = 116 + props.size * 11, L = cx - bw / 2, R = cx + bw / 2
  const body = `M${cx - 15},76 C${cx - 15},100 ${L + 6},108 ${L + 4},140 C${L},170 ${L},185 ${L + 8},215 C${L + 14},240 ${L + 4},262 ${L},290 L${L},${B - 16} Q${L},${B} ${L + 16},${B} L${R - 16},${B} Q${R},${B} ${R},${B - 16} L${R},140 C${R},112 ${cx + 15},100 ${cx + 15},76 Z`
  const hole = `M${R - 42},164 Q${R - 42},152 ${R - 30},152 L${R - 28},152 Q${R - 18},152 ${R - 18},164 L${R - 18},246 Q${R - 18},258 ${R - 30},258 Q${R - 42},258 ${R - 42},246 Z`
  const grip = `M${R - 16},142 L${R},142 Q${R + 7},142 ${R + 7},150 L${R + 7},262 Q${R + 7},272 ${R - 2},272 L${R - 16},272 Q${R - 22},252 ${R - 16},236 Q${R - 22},218 ${R - 16},202 Q${R - 22},184 ${R - 16},168 Z`
  const lw = Math.min(bw - 30, 120)
  return { bw, L, R, body, hole, grip, lw, lx: L + 12, fs: Math.min(19, lw / 5.4) }
})

const tall = computed(() => {
  const bw = 74 + props.size * 13, L = cx - bw / 2, R = cx + bw / 2
  const body = `M${cx - 16},72 L${cx - 16},104 C${cx - 18},150 ${L},250 ${L},340 L${L},356 Q${L},${B} ${L + 28},${B} L${R - 28},${B} Q${R},${B} ${R},356 L${R},340 C${R},250 ${cx + 18},150 ${cx + 16},104 L${cx + 16},72 Z`
  const wave = `M${L - 6},318 q8,-7 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0`
  return { bw, L, R, body, wave, fs: Math.min(17, bw / 6.2) }
})

const capsule = computed(() => {
  const bw = 70 + props.size * 12
  return { bw, L: cx - bw / 2, top: 96, h: B - 96, rx: bw * 0.46 }
})
</script>

<template>
  <svg viewBox="0 0 240 400" xmlns="http://www.w3.org/2000/svg" :aria-label="`${oil.name} ${size} litre bottle`">
    <defs>
      <linearGradient :id="id + 'l'" x1="0" x2="1">
        <stop offset="0" :stop-color="oil.liquid[1]" />
        <stop offset=".45" :stop-color="oil.liquid[0]" />
        <stop offset="1" :stop-color="oil.liquid[1]" />
      </linearGradient>
      <linearGradient :id="id + 'g'" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".1" />
        <stop offset=".12" stop-color="#fff" stop-opacity=".7" />
        <stop offset=".24" stop-color="#fff" stop-opacity="0" />
        <stop offset=".82" stop-color="#fff" stop-opacity="0" />
        <stop offset=".92" stop-color="#fff" stop-opacity=".35" />
        <stop offset="1" stop-color="#fff" stop-opacity=".05" />
      </linearGradient>
      <linearGradient :id="id + 'w'" x1="0" x2="1">
        <stop offset="0" stop-color="#e6e6e3" /><stop offset=".4" stop-color="#fff" /><stop offset="1" stop-color="#dcdcd8" />
      </linearGradient>
      <linearGradient :id="id + 'e'" x1="0" x2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".16" /><stop offset=".14" stop-color="#000" stop-opacity="0" />
        <stop offset=".86" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".16" />
      </linearGradient>
      <pattern :id="id + 'h'" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="transparent" /><rect width="1.4" height="6" fill="rgba(0,0,0,.08)" />
      </pattern>
    </defs>

    <!-- ===== 1. Handle jar ===== -->
    <g v-if="shape === 'jerry'">
      <clipPath :id="id + 'c'"><path :d="jerry.body + jerry.hole" clip-rule="evenodd" /></clipPath>
      <!-- cap + neck rings -->
      <rect :x="cx - 19" y="28" width="38" height="28" rx="4" :fill="oil.color" />
      <rect v-for="y in [34, 40, 46]" :key="y" :x="cx - 19" :y="y" width="38" height="1.4" fill="rgba(255,255,255,.3)" />
      <rect :x="cx - 21" y="56" width="42" height="5" rx="2" :fill="oil.color" opacity=".8" />
      <rect :x="cx - 16" y="61" width="32" height="16" fill="rgba(255,255,255,.5)" stroke="rgba(0,0,0,.12)" />
      <path :d="jerry.body + jerry.hole" fill-rule="evenodd" fill="rgba(255,255,255,.35)" stroke="rgba(0,0,0,.14)" stroke-width="1.2" />
      <g :clip-path="`url(#${id}c)`">
        <rect x="0" y="98" width="240" height="300" :fill="`url(#${id}l)`" />
        <path d="M0,98 Q60,93 120,98 T240,98 V102 H0Z" fill="rgba(255,255,255,.5)" />
        <rect x="0" y="0" width="240" height="400" :fill="`url(#${id}g)`" :transform="`translate(${jerry.L}) scale(${jerry.bw / 240},1)`" />
        <!-- moulded ribs & diagonal line -->
        <path v-for="y in [168, 190, 212]" :key="y" :d="`M${jerry.L + 14},${y} L${jerry.R - 52},${y}`" stroke="rgba(255,255,255,.75)" stroke-width="2.2" stroke-linecap="round" />
        <path :d="`M${jerry.L},252 L${jerry.R - 24},292`" stroke="rgba(255,255,255,.55)" stroke-width="1.2" />
      </g>
      <path :d="jerry.grip" :fill="oil.color" />
      <path :d="`M${jerry.R + 3},152 L${jerry.R + 3},262`" stroke="rgba(255,255,255,.3)" stroke-width="2" stroke-linecap="round" />
      <!-- label -->
      <rect :x="jerry.lx" y="296" :width="jerry.lw" height="82" rx="4" fill="#fbf8f1" />
      <rect :x="jerry.lx" y="296" :width="jerry.lw" height="6" :fill="oil.color" />
      <text :x="jerry.lx + jerry.lw / 2" y="326" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" :font-size="jerry.fs + 2" letter-spacing="-1" fill="#2b2b2b">naranga</text>
      <text :x="jerry.lx + jerry.lw / 2" y="344" text-anchor="middle" font-family="Inter,sans-serif" font-weight="500" font-size="9.5" letter-spacing="1.4" :fill="oil.color">{{ oil.short }}</text>
      <text :x="jerry.lx + jerry.lw / 2" y="355" text-anchor="middle" font-family="Inter,sans-serif" font-size="7" letter-spacing="1" fill="#777">COCONUT OIL</text>
      <text :x="jerry.lx + jerry.lw / 2" y="372" text-anchor="middle" font-family="Fraunces,serif" font-weight="300" font-size="14" fill="#2b2b2b">{{ size }} L</text>
    </g>

    <!-- ===== 2. Tall glass bottle ===== -->
    <g v-else-if="shape === 'tall'">
      <clipPath :id="id + 'c'"><path :d="tall.body" /></clipPath>
      <path :d="tall.body" fill="rgba(255,255,255,.4)" stroke="rgba(0,0,0,.14)" stroke-width="1.2" />
      <g :clip-path="`url(#${id}c)`">
        <rect x="0" y="96" width="240" height="300" :fill="`url(#${id}l)`" />
        <path d="M0,96 Q60,92 120,96 T240,96 V99 H0Z" fill="rgba(255,255,255,.55)" />
        <rect x="0" y="0" width="240" height="400" :fill="`url(#${id}g)`" :transform="`translate(${tall.L}) scale(${tall.bw / 240},1)`" />
        <path :d="tall.wave" fill="none" :stroke="oil.color" stroke-width="1.6" stroke-linejoin="round" />
        <circle v-for="[x, y, r] in [[cx - 6, 132, 1.6], [cx + 4, 170, 1.2], [cx - 3, 214, 2], [cx + 8, 262, 1.4], [cx - 10, 290, 1.1]]" :key="y" :cx="x" :cy="y" :r="r" fill="none" stroke="rgba(255,255,255,.8)" stroke-width=".8" />
      </g>
      <!-- cap -->
      <rect :x="cx - 20" y="18" width="40" height="28" rx="3" :fill="oil.color" />
      <rect v-for="x in [-14, -8, -2, 4, 10]" :key="x" :x="cx + x" y="20" width="1.6" height="24" fill="rgba(0,0,0,.12)" />
      <rect :x="cx - 22" y="44" width="44" height="7" rx="2" :fill="oil.color" />
      <rect :x="cx - 19" y="51" width="38" height="24" :fill="oil.color" />
      <path :d="`M${cx - 8},67 q8,-13 16,0 M${cx},67 l0,-9`" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.1" stroke-linecap="round" />
      <!-- vertical wordmark -->
      <text v-for="(ch, i) in 'NARANGA'" :key="i" :x="cx" :y="150 + i * 21" text-anchor="middle" font-family="Inter,sans-serif" font-weight="300" font-size="13" fill="#2b2b2b">{{ ch }}</text>
      <text :x="cx" y="346" text-anchor="middle" font-family="Fraunces,serif" font-weight="300" :font-size="tall.fs" fill="#2b2b2b">{{ label }}</text>
      <text :x="cx" y="360" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.5" letter-spacing="1.3" fill="#555">COCONUT OIL</text>
      <text :x="cx" y="376" text-anchor="middle" font-family="Inter,sans-serif" font-weight="500" font-size="8" fill="#2b2b2b">{{ size }}L</text>
    </g>

    <!-- ===== 3. Capsule bottle (virgin / skin) ===== -->
    <g v-else>
      <clipPath :id="id + 'c'"><rect :x="capsule.L" :y="capsule.top" :width="capsule.bw" :height="capsule.h" :rx="capsule.rx" /></clipPath>
      <rect :x="cx - 15" y="78" width="30" height="22" fill="rgba(255,255,255,.6)" stroke="rgba(0,0,0,.12)" />
      <rect :x="capsule.L" :y="capsule.top" :width="capsule.bw" :height="capsule.h" :rx="capsule.rx" fill="rgba(255,255,255,.5)" stroke="rgba(0,0,0,.18)" stroke-width="1.2" />
      <g :clip-path="`url(#${id}c)`">
        <rect x="0" :y="capsule.top + 6" width="240" height="300" :fill="`url(#${id}l)`" opacity=".75" />
        <rect :x="capsule.L" :y="capsule.top" :width="capsule.bw" :height="capsule.h" :fill="`url(#${id}e)`" />
        <rect x="0" y="0" width="240" height="400" :fill="`url(#${id}g)`" :transform="`translate(${capsule.L}) scale(${capsule.bw / 240},1)`" />
        <rect :x="capsule.L + 3" :y="capsule.top + 3" :width="capsule.bw - 6" :height="capsule.h - 6" :rx="capsule.rx - 3" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2" />
      </g>
      <!-- textured white cap -->
      <rect :x="cx - 22" y="24" width="44" height="56" rx="4" :fill="`url(#${id}w)`" stroke="rgba(0,0,0,.1)" />
      <rect :x="cx - 22" y="24" width="44" height="56" rx="4" :fill="`url(#${id}h)`" />
      <!-- minimal mark -->
      <circle :cx="cx" cy="224" r="10" fill="none" stroke="#2b2b2b" stroke-width="1.6" />
      <path :d="`M${cx + 4},214 q8,-10 15,-6 q-5,8 -15,6`" :fill="oil.color" />
      <text :x="cx" y="252" text-anchor="middle" font-family="Inter,sans-serif" font-weight="300" font-size="10" letter-spacing="3.4" fill="#3a3a3a">naranga</text>
      <text :x="cx" y="266" text-anchor="middle" font-family="Inter,sans-serif" font-weight="500" font-size="6.5" letter-spacing="2" :fill="oil.color">{{ oil.short }} · {{ size }}L</text>
    </g>
  </svg>
</template>
