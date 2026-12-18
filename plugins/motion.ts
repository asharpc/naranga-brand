/**
 * Scroll-motion directives:
 *  v-reveal    fade/slide up when scrolled into view (adds .in)
 *  v-split     splits text into masked words that rise in
 *  v-count     counts up to the value given, e.g. v-count="25000"
 *  v-parallax  moves an image at the given speed, e.g. v-parallax="0.1"
 * Elements start animating only after the loader is gone (body.ready).
 */
import type { Directive } from 'vue'

export default defineNuxtPlugin((nuxtApp) => {
  const ssr = { getSSRProps: () => ({}) }

  if (import.meta.server) {
    for (const n of ['reveal', 'split', 'count', 'parallax']) nuxtApp.vueApp.directive(n, ssr)
    return
  }

  const countUp = (el: HTMLElement) => {
    const end = Number(el.dataset.count)
    const t0 = performance.now(), dur = 1800
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur)
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4))).toLocaleString('en-IN')
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  const pending = new Set<Element>()
  let ready = false
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      const el = e.target as HTMLElement
      el.classList.add('in')
      el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp)
      if (el.dataset.count) countUp(el)
      io.unobserve(el)
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

  const watch = (el: Element) => (ready ? io.observe(el) : pending.add(el))
  nuxtApp.provide('motionReady', () => {
    ready = true
    pending.forEach(el => io.observe(el))
    pending.clear()
  })

  const reveal: Directive = { mounted: el => watch(el), unmounted: el => io.unobserve(el) }

  const split: Directive = {
    mounted(el: HTMLElement) {
      let d = 0
      const walk = (node: Node) => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment()
          n.textContent!.split(/(\s+)/).forEach(w => {
            if (!w) return
            if (/^\s+$/.test(w)) return frag.append(' ')
            const o = document.createElement('span'); o.className = 'w'
            const i = document.createElement('span'); i.textContent = w
            i.style.setProperty('--d', String(d++))
            o.append(i); frag.append(o)
          })
          n.replaceWith(frag)
        } else if (n.nodeType === 1 && (n as Element).tagName !== 'BR' && !(n as HTMLElement).dataset.count) walk(n)
      })
      el.classList.add('split')
      walk(el)
      watch(el)
    },
    unmounted: el => io.unobserve(el)
  }

  const count: Directive = {
    mounted(el: HTMLElement, b) { el.dataset.count = String(b.value); el.textContent = '0' }
  }

  const layers = new Set<HTMLElement>()
  const parallax: Directive = {
    mounted(el: HTMLElement, b) { el.dataset.speed = String(b.value ?? 0.1); layers.add(el) },
    unmounted(el: HTMLElement) { layers.delete(el) }
  }
  const onScroll = () => layers.forEach(img => {
    const r = img.parentElement!.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight) return
    const p = r.top + r.height / 2 - innerHeight / 2
    img.style.transform = `translate3d(0,${-p * Number(img.dataset.speed)}px,0)`
  })
  addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true })

  nuxtApp.vueApp.directive('reveal', reveal)
  nuxtApp.vueApp.directive('split', split)
  nuxtApp.vueApp.directive('count', count)
  nuxtApp.vueApp.directive('parallax', parallax)
})
