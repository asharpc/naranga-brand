<script setup lang="ts">
const msgs = ['Free delivery on orders above ₹999 →', 'Fresh batch pressed this week →', 'Buy 5 litres, save 15% →']
</script>

<template>
  <div class="announce">
    <div class="announce__track">
      <span v-for="(m, i) in [...msgs, ...msgs]" :key="i">{{ m }}</span>
    </div>
  </div>
</template>
