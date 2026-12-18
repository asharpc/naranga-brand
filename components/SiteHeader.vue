<script setup lang="ts">
const { count, bump, open } = useCart()
const hidden = ref(false)
const shadow = ref(false)
const menu = ref(false)
const megaHover = ref(false)
const bumping = ref(false)

watch(bump, () => {
  bumping.value = false
  requestAnimationFrame(() => (bumping.value = true))
})

let lastY = 0
const onScroll = () => {
  const y = scrollY
  shadow.value = y > 40
  hidden.value = y > lastY && y > 400 && !megaHover.value
  lastY = y
}
onMounted(() => addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => removeEventListener('scroll', onScroll))

const jump = useState<number | null>('jump', () => null)
const go = (i: number) => (jump.value = i)
</script>

<template>
  <header class="header" :class="{ hide: hidden, shadow }">
    <div class="header__inner">
      <button class="burger" :class="{ on: menu }" aria-label="Menu" @click="menu = !menu"><span /><span /></button>
      <a href="#" class="logo">naranga</a>
      <nav class="nav">
        <div class="nav__item has-mega" @mouseenter="megaHover = true" @mouseleave="megaHover = false">
          <a href="#shop">Shop <i class="chev" /></a>
          <div class="mega">
            <div class="mega__inner">
              <div class="mega__col">
                <p class="mega__label">Oils</p>
                <a v-for="(o, i) in OILS" :key="o.id" href="#shop" @click="go(i)">{{ o.name }}</a>
              </div>
              <div class="mega__col">
                <p class="mega__label">Sizes</p>
                <a v-for="s in SIZES" :key="s" href="#shop">{{ s }} Litre</a>
              </div>
              <a href="#shop" class="mega__card">
                <img :src="img('1588413333412-82148535db53', 900)" alt="">
                <span>Shop all oils →</span>
              </a>
              <a href="#collection" class="mega__card">
                <img :src="img('1560769680-ba2f3767c785', 900)" alt="">
                <span>Family packs →</span>
              </a>
            </div>
          </div>
        </div>
        <div class="nav__item"><a href="#process">Our Process</a></div>
        <div class="nav__item"><a href="#recipes">Recipes</a></div>
        <div class="nav__item"><a href="#story">About</a></div>
      </nav>
      <div class="header__icons">
        <a href="#footer" class="hide-sm">Support</a>
        <button aria-label="Search" class="icon"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
        <button aria-label="Account" class="icon hide-sm"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg></button>
        <button aria-label="Cart" class="icon cart-btn" :class="{ bump: bumping }" @click="open = true">
          <svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>
          <ClientOnly><b :class="{ on: count > 0 }">{{ count }}</b></ClientOnly>
        </button>
      </div>
    </div>
  </header>

  <div class="mmenu" :class="{ on: menu }">
    <a v-for="[href, label] in [['#shop','Shop'],['#process','Our Process'],['#recipes','Recipes'],['#story','About'],['#footer','Support']]"
       :key="href" :href="href" @click="menu = false">{{ label }}</a>
  </div>
</template>
