<script setup lang="ts">
/**
 * Pinned 3D showcase: a real-time glass bottle turns as you scroll while
 * colour panels for each oil wipe up behind it, with giant headlines,
 * floating oil drops, a frosted-glass buy card and a bottle switcher.
 */
const N = OILS.length
const sec = ref<HTMLElement>()
const cv = ref<HTMLCanvasElement>()
const p = ref(0) // 0 = intro, 1..N = oil panels
const loaded = useState('loaded', () => false)
const ready3d = ref(false)
const { add } = useCart()

const wipe = (i: number) => Math.min(1, Math.max(0, (p.value - i - 0.45) / 0.5))
const active = computed(() => OILS.reduce((a, _, i) => (wipe(i) > 0.5 ? i + 1 : a), 0)) // 0 = intro
const oilIdx = computed(() => Math.max(0, active.value - 1))
const oil = computed(() => OILS[oilIdx.value])
const size = ref(1)

const HEAD: Record<string, [string, string]> = {
  pure: ['PURE', 'COCONUT'], virgin: ['VIRGIN', 'COCONUT'], allpurpose: ['ALL', 'PURPOSE'], coconut: ['COCONUT', 'OIL']
}
const SPECS: Record<string, [string, string][]> = {
  pure: [['Wood pressed', 'Slow-pressed from sun-dried copra'], ['Naturally filtered', 'Cloth-filtered, never refined'], ['Best for', 'Kerala cooking, frying & hair']],
  virgin: [['Cold pressed', 'From fresh coconut milk, no heat'], ['Water clear', 'Rich in natural lauric acid'], ['Best for', 'Skin, hair & baby care']],
  allpurpose: [['Pre-scalded', 'Gently heated for a longer shelf life'], ['Toasty aroma', 'Deep, traditional flavour'], ['Best for', 'Frying, cooking & lamps']],
  coconut: [['Unblended', '100% coconut, nothing added'], ['Freezes white', 'The purity test, every winter'], ['Best for', 'Every corner of your home']]
}

let scene: Awaited<ReturnType<typeof import('~/lib/bottleScene')['createBottleScene']>> | undefined
let lastY = 0
let io: IntersectionObserver | undefined

const onScroll = () => {
  if (!sec.value) return
  const r = sec.value.getBoundingClientRect()
  p.value = Math.min(N + 0.4, Math.max(0, -r.top / innerHeight))
  scene?.setProgress(p.value, scrollY - lastY)
  lastY = scrollY
}
watch(oilIdx, i => { scene?.setOil(i); size.value = 1 })

const goTo = (i: number) => {
  if (!sec.value) return
  const top = sec.value.getBoundingClientRect().top + scrollY
  scrollTo({ top: top + (i + 1) * innerHeight, behavior: 'smooth' })
}

onMounted(async () => {
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  await Promise.all([document.fonts.load('300 70px Fraunces'), document.fonts.load('600 130px Inter'), document.fonts.ready])
  const { createBottleScene } = await import('~/lib/bottleScene')
  if (!cv.value) return
  scene = createBottleScene(cv.value, OILS)
  scene.setOil(oilIdx.value)
  scene.setProgress(p.value, 0)
  io = new IntersectionObserver(([e]) => (e.isIntersecting ? scene?.play() : scene?.pause()))
  io.observe(sec.value!)
  ready3d.value = true
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  io?.disconnect()
  scene?.dispose()
})
</script>

<template>
  <section ref="sec" class="show" :class="{ go: loaded }" :style="{ height: (N + 1.4) * 100 + 'vh' }">
    <div class="show__sticky">
      <!-- intro -->
      <div class="show__intro" :style="{ transform: `translateY(${-Math.min(p, 1) * 8}vh)` }">
        <h1 class="show__big"><span><i>PURE FROM</i></span><span><i>THE PALM.</i></span></h1>
        <p class="show__lead">Coconut oils pressed in Kerala — poured into glass, made for every corner of your home.</p>
      </div>

      <!-- one colour panel per oil -->
      <div v-for="(o, i) in OILS" :key="o.id" class="show__panel" :class="{ on: active === i + 1 }"
           :style="{ '--c': o.color, clipPath: `inset(${(1 - wipe(i)) * 100}% 0 0 0)` }">
        <h2 class="show__big light"><span><i>{{ HEAD[o.id][0] }}</i></span><span><i>{{ HEAD[o.id][1] }}</i></span></h2>
        <p class="show__cap">{{ o.sub }}</p>
        <div class="show__specs">
          <div><h3>{{ o.name }}</h3><p>{{ o.tag }}</p></div>
          <div v-for="[t, d] in SPECS[o.id]" :key="t"><h4>{{ t }}</h4><p>{{ d }}</p></div>
        </div>
        <div class="show__mark">✺ naranga</div>
      </div>

      <!-- real-time 3D -->
      <canvas ref="cv" class="show__canvas" :class="{ on: ready3d && loaded }" />

      <!-- frosted glass buy card -->
      <div class="gcard" :class="{ dark: active === 0 }">
        <div class="gcard__img"><OilBottle :oil="oil" :size="size" /></div>
        <div class="gcard__body">
          <div class="gcard__row"><b>{{ oil.name }}</b><span>{{ size }} L</span></div>
          <div class="gcard__sizes">
            <button v-for="s in SIZES" :key="s" :class="{ on: s === size }" @click="size = s">{{ s }}L</button>
          </div>
          <div class="gcard__row"><span class="gcard__price">{{ inr(price(oil, size)) }}</span>
            <button class="gcard__buy" @click="add(oil.id, size, oil.shapes[0])">Buy now →</button>
          </div>
        </div>
      </div>

      <!-- bottle switcher -->
      <div class="thumbs" :class="{ dark: active === 0 }">
        <button v-for="(o, i) in OILS" :key="o.id" :class="{ on: active === i + 1 }" :aria-label="o.name" @click="goTo(i)">
          <OilBottle :oil="o" :size="2" />
        </button>
      </div>
      <div class="show__hint" :style="{ opacity: p < 0.15 ? 1 : 0 }">Scroll to explore <i>↓</i></div>
    </div>
  </section>
</template>

<style scoped>
.show{position:relative;background:var(--cream);margin-top:-68px}
.show__sticky{position:sticky;top:0;height:100vh;overflow:hidden}
.show__intro{position:absolute;inset:0;padding:calc(68px + 9vh) var(--pad) 0;will-change:transform}
.show__big{font-family:var(--sans);font-weight:400;font-size:clamp(64px,12.2vw,230px);line-height:.86;letter-spacing:-.055em;color:#1f1f1f;margin:0}
.show__big span{display:block;overflow:hidden;padding-bottom:.04em}
.show__big i{font-style:normal;display:inline-block;transform:translateY(105%);transition:transform 1.2s var(--ease)}
.show.go .show__intro .show__big i{transform:none}
.show__big span:nth-child(2) i{transition-delay:.08s}
.show__lead{max-width:340px;margin-top:28px;font-size:15px;line-height:1.55;color:#444;opacity:0;transition:opacity 1s .5s}
.show.go .show__lead{opacity:1}

.show__panel{position:absolute;inset:0;padding:calc(68px + 9vh) var(--pad) 0;color:#fff;
  background:radial-gradient(120% 90% at 72% 38%,color-mix(in srgb,var(--c) 78%,#fff) 0%,var(--c) 38%,color-mix(in srgb,var(--c) 30%,#000) 100%)}
.show__panel .show__big{color:#fff}
.show__panel.on .show__big i{transform:none}
.show__cap{margin-top:22px;font-size:14px;opacity:.85}
.show__specs{position:absolute;left:var(--pad);right:var(--pad);bottom:15vh;display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:30px;max-width:1100px}
.show__specs h3{font-family:var(--serif);font-weight:300;font-size:26px;margin:0 0 6px}
.show__specs h4{font-weight:400;font-size:13px;opacity:.7;margin:0 0 6px}
.show__specs p{font-size:14px;margin:0;opacity:.95}
.show__specs>div:first-child p{text-transform:capitalize}
.show__specs>div{opacity:0;transform:translateY(20px);transition:all .9s var(--ease)}
.show__panel.on .show__specs>div{opacity:1;transform:none}
.show__panel.on .show__specs>div:nth-child(2){transition-delay:.08s}
.show__panel.on .show__specs>div:nth-child(3){transition-delay:.16s}
.show__panel.on .show__specs>div:nth-child(4){transition-delay:.24s}
.show__mark{position:absolute;right:var(--pad);top:50%;font-weight:600;letter-spacing:-.02em}

.show__canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transform:translateY(6vh) scale(.96);transition:opacity 1.4s var(--ease),transform 1.6s var(--ease)}
.show__canvas.on{opacity:1;transform:none}

/* frosted glass card */
.gcard{position:absolute;right:var(--pad);top:calc(68px + 7vh);width:330px;display:flex;gap:14px;padding:12px;border-radius:16px;
  background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.38);
  -webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);
  box-shadow:0 20px 50px -20px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.5);color:#fff;transition:background .6s,color .6s,border-color .6s}
.gcard.dark{background:rgba(255,255,255,.5);border-color:rgba(255,255,255,.9);color:var(--ink);box-shadow:0 20px 50px -24px rgba(0,0,0,.25),inset 0 1px 0 #fff}
.gcard__img{flex:0 0 76px;height:96px;border-radius:10px;background:rgba(255,255,255,.22);display:grid;place-items:center}
.gcard__img svg{height:86px}
.gcard__body{flex:1;display:flex;flex-direction:column;justify-content:space-between;font-size:13px}
.gcard__row{display:flex;justify-content:space-between;align-items:center;gap:8px}
.gcard__row b{font-weight:500}
.gcard__sizes{display:flex;gap:4px}
.gcard__sizes button{font-size:10.5px;padding:3px 7px;border-radius:99px;border:1px solid currentColor;opacity:.55;color:inherit}
.gcard__sizes button.on{opacity:1;background:currentColor}
.gcard__sizes button.on{color:inherit}
.gcard__sizes button.on{background:rgba(255,255,255,.35)}
.gcard.dark .gcard__sizes button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.gcard__price{font-size:16px;font-weight:500}
.gcard__buy{font-size:13px;color:inherit;text-decoration:underline;text-underline-offset:3px}

/* switcher */
.thumbs{position:absolute;left:50%;bottom:4vh;transform:translateX(-50%);display:flex;gap:10px}
.thumbs button{width:62px;height:70px;border-radius:12px;display:grid;place-items:center;
  background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);
  -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:transform .4s var(--ease),border-color .3s,background .3s}
.thumbs button svg{height:58px}
.thumbs button:hover{transform:translateY(-4px)}
.thumbs button.on{border-color:#fff;background:rgba(255,255,255,.38)}
.thumbs.dark button{background:rgba(255,255,255,.55);border-color:rgba(0,0,0,.08);box-shadow:0 8px 24px -12px rgba(0,0,0,.25)}
.show__hint{position:absolute;left:var(--pad);bottom:5vh;font-size:12.5px;color:#555;transition:opacity .5s}
.show__hint i{font-style:normal;display:inline-block;animation:bob 1.6s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(4px)}}

@media (max-width:860px){
  .show__intro,.show__panel{padding-top:9vh}
  .show__big{font-size:17vw}
  .gcard{left:16px;right:16px;width:auto;top:auto;bottom:12vh}
  .show__specs,.show__mark,.show__cap,.show__hint{display:none}
  .thumbs{bottom:2.5vh}
  .thumbs button{width:50px;height:56px}
  .thumbs button svg{height:46px}
}
</style>
