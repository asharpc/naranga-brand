<script setup lang="ts">
const { msg, on } = useToast()
</script>

<template>
  <div class="toast" :class="{ on }">{{ msg }}</div>
</template>
