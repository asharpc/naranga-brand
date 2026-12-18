<script setup lang="ts">
const loaded = useState('loaded', () => false)
const gone = ref(false)
const { $motionReady } = useNuxtApp()
onMounted(() => {
  const finish = () => setTimeout(() => {
    loaded.value = true
    setTimeout(() => ($motionReady as () => void)(), 250)
    setTimeout(() => (gone.value = true), 1200)
  }, 900)
  document.readyState === 'complete' ? finish() : addEventListener('load', finish, { once: true })
})
</script>

<template>
  <div v-if="!gone" class="loader" :class="{ done: loaded }">
    <div class="loader__word">
      <span v-for="(l, i) in 'naranga'" :key="i" :style="{ '--i': i }">{{ l }}</span>
    </div>
  </div>
</template>
