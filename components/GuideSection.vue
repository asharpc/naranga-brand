<script setup lang="ts">
const grid = [
  ['1580984969071-a8da5656c2fb', 'Split coconut'],
  ['1621958180509-74e9a29b3758', 'Golden oil drop'],
  ['1560769680-ba2f3767c785', 'Coconut halves'],
  ['1603779046675-2eccbab9b982', 'Fresh coconuts']
]
</script>

<template>
  <section id="recipes" class="guide">
    <div class="guide__left">
      <p v-reveal class="eyebrow reveal">latest guide</p>
      <h2 v-split class="display-sm">The Coconut Kitchen Collection</h2>
      <p v-reveal class="body reveal">
        From crisp Kerala-style banana chips to a warm oil hair ritual on Sunday mornings — find recipes and
        rituals you'll love making and sharing all season long.
      </p>
      <div v-reveal class="links reveal">
        <a href="#">Get the guide <i class="arr">→</i></a>
        <a href="#">Explore recipes <i class="arr">→</i></a>
      </div>
      <div v-reveal class="guide__img imgreveal">
        <img v-parallax="0.08" :src="img('1759749597775-86547ca37b53', 1400)" alt="Cooking with coconut oil">
      </div>
    </div>
    <div class="guide__right">
      <div v-for="[id, alt] in grid" :key="id" v-reveal class="imgreveal">
        <img :src="img(id)" :alt="alt">
      </div>
    </div>
  </section>
</template>
