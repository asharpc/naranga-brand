<script setup lang="ts">
const reviews = [
  ['The smell when you open the bottle takes me straight back to my ammachi\'s kitchen. Fish fry has never tasted this good.', 'Anjali M. · Kochi · Pure Coconut Oil, 5L'],
  ['I use the virgin oil on my baby\'s skin and in my own hair. Light, clean and absolutely no sticky feeling.', 'Priya S. · Bengaluru · Virgin Coconut Oil, 1L'],
  ['We run a small eatery and switched to the all-purpose 5 litre. Consistent quality, honest price, fast delivery.', 'Rahul K. · Chennai · All-Purpose Oil, 5L'],
  ['Finally a coconut oil that actually freezes white in winter — you can tell it\'s pure.', 'Meera J. · Pune · Coconut Oil, 2L'],
  ['Beautiful bottle, beautiful oil. The 3 litre is the perfect size for our family of four.', 'Arjun N. · Mumbai · Pure Coconut Oil, 3L']
]
const track = ref<HTMLElement>()
const i = ref(0)
const offset = ref(0)

const step = () => (track.value?.children[0] as HTMLElement)?.offsetWidth + 20 || 420
const max = () => track.value ? Math.max(0, Math.ceil((track.value.scrollWidth - track.value.parentElement!.offsetWidth) / step())) : 0
const go = (n: number) => { i.value = Math.max(0, Math.min(max(), n)); offset.value = i.value * step() }

let t: ReturnType<typeof setInterval>
onMounted(() => (t = setInterval(() => go(i.value >= max() ? 0 : i.value + 1), 6000)))
onBeforeUnmount(() => clearInterval(t))
</script>

<template>
  <section class="reviews">
    <div class="reviews__head">
      <p v-reveal class="eyebrow reveal">4.9 out of 5 stars</p>
      <h2 v-split class="display-sm"><span v-count="25000" />+ 5-Star Reviews</h2>
      <p v-reveal class="body reveal">Don't just take our word for it — homes across India love what NARANGA brings to the table.</p>
      <div v-reveal class="rnav reveal">
        <button aria-label="Previous" @click="go(i - 1)">←</button>
        <button aria-label="Next" @click="go(i + 1)">→</button>
      </div>
    </div>
    <div class="reviews__view">
      <div ref="track" class="reviews__track" :style="{ transform: `translateX(${-offset}px)` }">
        <figure v-for="[quote, who] in reviews" :key="who" class="review">
          <div class="stars">★★★★★</div>
          <blockquote>“{{ quote }}”</blockquote>
          <figcaption>{{ who }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
