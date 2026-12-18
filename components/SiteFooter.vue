<script setup lang="ts">
const email = ref('')
const done = ref(false)
const submit = () => { email.value = ''; done.value = true }
const cols = {
  Shop: [['Pure Coconut Oil', '#shop'], ['Virgin Coconut Oil', '#shop'], ['All-Purpose Oil', '#shop'], ['Coconut Oil', '#shop']],
  Learn: [['Our Process', '#process'], ['Recipes', '#recipes'], ['Our Story', '#story'], ['Lab Reports', '#']],
  Support: [['Contact Us', '#'], ['Shipping', '#'], ['Returns', '#'], ['Bulk Orders', '#']]
}
</script>

<template>
  <footer id="footer" class="footer">
    <div class="footer__top">
      <div class="news">
        <h3 class="display-xs">Keep up in the kitchen</h3>
        <p>Seasonal recipes, oil rituals and the occasional first look at what we're pressing next. No spam, ever.</p>
        <form @submit.prevent="submit">
          <input v-model="email" type="email" placeholder="Email address" required>
          <button>Sign Up</button>
        </form>
        <small>{{ done ? 'Thank you — welcome to the NARANGA kitchen.' : '' }}</small>
      </div>
      <div class="fcols">
        <div v-for="(links, title) in cols" :key="title">
          <p>{{ title }}</p>
          <a v-for="[t, h] in links" :key="t" :href="h">{{ t }}</a>
        </div>
      </div>
    </div>
    <div class="footer__word" aria-hidden="true">naranga</div>
    <div class="footer__bottom">
      <span>© {{ new Date().getFullYear() }} NARANGA. All rights reserved.</span>
      <span>Privacy · Terms · FSSAI Lic. No. XXXXXXXXXXXXXX</span>
    </div>
  </footer>
</template>
