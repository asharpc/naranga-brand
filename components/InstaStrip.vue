<script setup lang="ts">
const ids = [
  '1474979266404-7eaacbcd87c5', '1659057106967-1144bfb2fe18', '1597636319015-1fce74db8798', '1760445529865-1311cf88ef45',
  '1537191072641-5e19cc173c6a', '1585494716074-4788d5a54b1d', '1761576882205-ac0ec9df45c2', '1785627744349-ab41fffd5074'
]
const track = ref<HTMLElement>()
let x = 0, v = 0.4, drag = false, sx = 0, sxx = 0, raf = 0

const loop = () => {
  const el = track.value
  if (el) {
    const half = el.scrollWidth / 2
    if (!drag) x -= v
    if (x < -half) x += half
    if (x > 0) x -= half
    el.style.transform = `translate3d(${x}px,0,0)`
  }
  raf = requestAnimationFrame(loop)
}
const down = (e: PointerEvent) => { drag = true; sx = e.clientX; sxx = x; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
const move = (e: PointerEvent) => { if (drag) x = sxx + (e.clientX - sx) }
const up = () => (drag = false)

onMounted(() => (raf = requestAnimationFrame(loop)))
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <section class="insta">
    <h2 v-split class="display-sm">As seen in your kitchen</h2>
    <div class="insta__strip" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"
         @mouseenter="v = 0.12" @mouseleave="v = 0.4">
      <div ref="track" class="insta__track">
        <img v-for="(id, i) in [...ids, ...ids]" :key="i" :src="img(id, 800)" alt="" draggable="false">
      </div>
    </div>
    <a v-reveal href="#" class="textlink reveal">View our instagram <i class="arr">→</i></a>
  </section>
</template>
