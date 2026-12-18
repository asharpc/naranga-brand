// Keeps the cart in localStorage between visits.
export default defineNuxtPlugin(() => {
  const { items } = useCart()
  try { items.value = JSON.parse(localStorage.getItem('naranga-cart') || '[]') } catch {}
  watch(items, v => localStorage.setItem('naranga-cart', JSON.stringify(v)), { deep: true })
})
