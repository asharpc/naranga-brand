<script setup lang="ts">
const open = defineModel<boolean>({ default: false })
const slides = [
  ['1506953823976-52e1fdc0149a', 'It starts on the coast.'],
  ['1564490292125-2e3c78a0ef44', 'Under a canopy of palms.'],
  ['1553787434-dd9eb4ea4d0b', 'Where the copra dries in the sun.'],
  ['1768689033119-c3ac1e437d20', 'Pressed slowly, the old way.'],
  ['1588413333412-82148535db53', 'And bottled pure, for you.']
]
const i = ref(0)
let t: ReturnType<typeof setInterval> | undefined

watch(open, v => {
  document.body.classList.toggle('lock', v)
  clearInterval(t)
  if (v) { i.value = 0; t = setInterval(() => (i.value = (i.value + 1) % slides.length), 3800) }
})
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => { removeEventListener('keydown', onKey); clearInterval(t) })
</script>

<template>
  <Teleport to="body">
    <div class="modal" :class="{ on: open }">
      <button aria-label="Close" @click="open = false">✕</button>
      <div class="modal__slides">
        <img v-for="([id], k) in slides" :key="id" :src="img(id, 2000)" alt="" :class="{ on: open && k === i }">
      </div>
      <Transition name="cap" mode="out-in">
        <p :key="i" class="modal__cap">{{ slides[i][1] }}</p>
      </Transition>
    </div>
  </Teleport>
</template>
