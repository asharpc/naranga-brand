<script setup lang="ts">
const { items, open, total, inc, dec, remove } = useCart()
const { show } = useToast()
watch(open, v => document.body.classList.toggle('lock', v))
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))
const left = computed(() => FREE_DELIVERY - total.value)
</script>

<template>
  <div class="scrim" :class="{ on: open }" @click="open = false" />
  <aside class="drawer" :class="{ on: open }">
    <div class="drawer__head">
      <h3>Your cart</h3>
      <button aria-label="Close" @click="open = false">✕</button>
    </div>
    <div class="drawer__free">
      <p>{{ left > 0 ? `You're ${inr(left)} away from free delivery` : 'You’ve unlocked free delivery 🌴' }}</p>
      <div><i :style="{ width: Math.min(100, (total / FREE_DELIVERY) * 100) + '%' }" /></div>
    </div>
    <div class="drawer__items">
      <p v-if="!items.length" class="empty">Your cart is empty.<br>Pure goodness is one click away.</p>
      <div v-for="(c, i) in items" :key="c.id + c.s + c.b" class="citem">
        <div class="th"><OilBottle :oil="oilById(c.id)" :size="c.s" :shape="c.b" /></div>
        <div>
          <h6>{{ oilById(c.id).name }}</h6>
          <small>{{ c.s }} Litre<template v-if="c.b"> · {{ SHAPE_LABEL[c.b] }}</template></small><br>
          <div class="qty">
            <button @click="dec(i)">−</button><span>{{ c.q }}</span><button @click="inc(i)">+</button>
          </div>
        </div>
        <div style="text-align: right">
          <span>{{ inr(price(oilById(c.id), c.s) * c.q) }}</span>
          <button class="rm" @click="remove(i)">Remove</button>
        </div>
      </div>
    </div>
    <div class="drawer__foot">
      <div><span>Subtotal</span><b>{{ inr(total) }}</b></div>
      <button class="btn-solid" @click="show('Checkout coming soon — connect your store to go live')">Checkout</button>
    </div>
  </aside>
</template>
