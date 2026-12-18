<script setup lang="ts">
const steps = [
  ['1509817775895-79efefb813d9', 'Hand-picked', 'Fully mature coconuts, harvested at 12 months from partner farms along the coast.'],
  ['1553787434-dd9eb4ea4d0b', 'Sun-dried copra', 'Kernels dried slowly under the sun — never smoked, never sulphured.'],
  ['1768689033119-c3ac1e437d20', 'Pressed', 'Wood & cold pressing at low temperatures keeps the aroma and nutrients alive.'],
  ['1602928298849-325cec8771c0', 'Naturally filtered', 'Settled and filtered through cloth for days. Clear, golden, unrefined.'],
  ['1474979266404-7eaacbcd87c5', 'Bottled fresh', 'Lab tested, sealed and shipped within days of pressing — in 1 to 5 litres.']
]

// Pinned section: vertical scroll drives the track sideways.
const pin = ref<HTMLElement>()
const track = ref<HTMLElement>()
const x = ref(0)
const progress = ref(0)

const size = () => {
  if (!pin.value || !track.value) return
  const dist = Math.max(0, track.value.scrollWidth - innerWidth)
  pin.value.style.height = innerHeight + dist + 'px'
}
const onScroll = () => requestAnimationFrame(() => {
  if (!pin.value || !track.value) return
  const r = pin.value.getBoundingClientRect()
  const total = pin.value.offsetHeight - innerHeight
  const p = Math.min(1, Math.max(0, -r.top / (total || 1)))
  x.value = p * Math.max(0, track.value.scrollWidth - innerWidth)
  progress.value = p
})
onMounted(() => {
  size(); onScroll()
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', size)
  addEventListener('load', size)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', size)
})
</script>

<template>
  <section id="process" class="process">
    <div class="process__head">
      <p v-reveal class="eyebrow reveal">our process</p>
      <h2 v-split class="display-sm">From the grove to the bottle in five honest steps</h2>
    </div>
    <div ref="pin" class="process__pin">
      <div ref="track" class="process__track" :style="{ transform: `translate3d(${-x}px,0,0)` }">
        <article v-for="([id, title, text], i) in steps" :key="title" class="step">
          <img :src="img(id, 1200)" alt="">
          <span>0{{ i + 1 }}</span>
          <h3>{{ title }}</h3>
          <p>{{ text }}</p>
        </article>
        <div class="process__bar" :style="{ transform: `translate3d(${x}px,0,0)` }">
          <i :style="{ transform: `scaleX(${progress})` }" />
        </div>
      </div>
    </div>
  </section>
</template>
