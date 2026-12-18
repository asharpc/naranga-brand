<script setup lang="ts">
const active = ref(0)
const oil = computed(() => OILS[active.value])
const jump = useState<number | null>('jump', () => null)
const label = (name: string) => name.replace(' Coconut Oil', '').replace('Pre-Scalded ', '')
</script>

<template>
  <section id="collection" class="collection">
    <h2 v-split class="display">The Naranga collection</h2>
    <p v-reveal class="lead reveal">
      One palm, four oils. Each NARANGA oil is made for a different moment in your home — cooking, frying,
      skin, hair and the evening lamp. Start with one, and grow into the family.
    </p>
    <div v-reveal class="tabs reveal">
      <button v-for="(o, i) in OILS" :key="o.id" :class="{ on: i === active }" @click="active = i">
        {{ label(o.name) }} collection
      </button>
    </div>

    <div :key="oil.id" class="coll">
      <div class="coll__hero fadeswap">
        <img class="bg" :src="img(oil.bg, 1600)" alt="">
        <OilBottle :oil="oil" :size="5" />
        <h3>{{ oil.name }}</h3>
        <p>{{ oil.desc }}</p>
        <a href="#shop" @click="jump = active">Shop the {{ oil.short.toLowerCase() }} oil <i class="arr">→</i></a>
      </div>
      <div class="coll__side fadeswap" style="animation-delay: .1s">
        <h4>Made for <a href="#shop" @click="jump = active">Shop all sizes <i class="arr">→</i></a></h4>
        <div class="uses">
          <div v-for="[title, text, id] in oil.uses" :key="title" class="use">
            <div class="ph"><img :src="img(id, 700)" :alt="title" loading="lazy"></div>
            <h5>{{ title }}</h5>
            <p>{{ text }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
