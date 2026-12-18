<script setup lang="ts">
import type { Oil } from '~/composables/useOils'

const props = defineProps<{ oil: Oil; index: number }>()
const size = ref(1)
const shape = ref(props.oil.shapes[0])
const { add } = useCart()

// pulse when chosen from the Shop menu or the collection tabs
const jump = useState<number | null>('jump', () => null)
const card = ref<HTMLElement>()
watch(jump, i => {
  if (i !== props.index) return
  card.value?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }],
    { duration: 900, delay: 600, easing: 'ease-in-out' })
  jump.value = null
})
</script>

<template>
  <article ref="card" v-reveal class="prod reveal" :style="{ transitionDelay: index * 90 + 'ms' }">
    <div class="prod__stage">
      <Transition name="bottle" mode="out-in">
        <OilBottle :key="size + shape" :oil="oil" :size="size" :shape="shape" />
      </Transition>
    </div>
    <p class="prod__tag" :style="{ color: oil.color }">{{ oil.tag }}</p>
    <h3>{{ oil.name }}</h3>
    <p class="prod__sub">{{ oil.sub }}</p>
    <div class="shapes">
      <button v-for="b in oil.shapes" :key="b" :class="{ on: b === shape, only: oil.shapes.length === 1 }"
              :disabled="oil.shapes.length === 1" @click="shape = b">
        <OilBottle :oil="oil" :size="3" :shape="b" />
        <span>{{ SHAPE_LABEL[b] }}</span>
      </button>
    </div>
    <div class="sizes">
      <button v-for="s in SIZES" :key="s" :class="{ on: s === size }" @click="size = s">{{ s }}L</button>
    </div>
    <p class="price"><span>{{ inr(price(oil, size)) }}</span><s>{{ inr(mrp(oil, size)) }}</s></p>
    <button class="pill add" @click="add(oil.id, size, shape)">Add to cart <i class="arr">→</i></button>
  </article>
</template>
