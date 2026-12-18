<script setup lang="ts">
const film = ref(false)
</script>

<template>
  <section id="story" class="story">
    <div class="story__media">
      <img v-parallax="0.15" :src="img('1775126679367-3057683ced2e', 2400)" alt="Sunlight through palm fronds">
    </div>
    <div class="story__content">
      <h2 v-split class="display light">What's Inside</h2>
      <p v-reveal class="reveal">
        NARANGA began the way the best things do — not with a business plan, but with a belief that the oil in
        your kitchen should be as pure as the palm it came from.
      </p>
      <button v-reveal class="play reveal" @click="film = true"><span>▶</span> Watch the film</button>
    </div>
    <FilmModal v-model="film" />
  </section>
</template>
