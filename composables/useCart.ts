import type { BottleShape } from './useOils'

export interface CartLine { id: string; s: number; q: number; b?: BottleShape }

export function useToast() {
  const msg = useState('toast-msg', () => '')
  const on = useState('toast-on', () => false)
  let t: ReturnType<typeof setTimeout> | undefined
  const show = (m: string) => {
    msg.value = m
    on.value = true
    clearTimeout(t)
    t = setTimeout(() => (on.value = false), 2600)
  }
  return { msg, on, show }
}

export function useCart() {
  const items = useState<CartLine[]>('cart', () => [])
  const open = useState('cart-open', () => false)
  const bump = useState('cart-bump', () => 0)
  const { show } = useToast()

  const count = computed(() => items.value.reduce((a, c) => a + c.q, 0))
  const total = computed(() => items.value.reduce((a, c) => a + price(oilById(c.id), c.s) * c.q, 0))

  const add = (id: string, s: number, b?: BottleShape) => {
    const line = items.value.find(c => c.id === id && c.s === s && c.b === b)
    line ? line.q++ : items.value.push({ id, s, q: 1, b })
    bump.value++
    show(`${oilById(id).name} · ${s}L${b ? ' · ' + SHAPE_LABEL[b] : ''} added`)
    open.value = true
  }
  const inc = (i: number) => items.value[i].q++
  const dec = (i: number) => { if (--items.value[i].q < 1) items.value.splice(i, 1) }
  const remove = (i: number) => items.value.splice(i, 1)

  return { items, open, bump, count, total, add, inc, dec, remove }
}
