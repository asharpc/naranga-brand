# naranga-brand

Website for **NARANGA** coconut oils — Pure, Virgin, Pre-Scalded All-Purpose and Coconut Oil in 1–5 litre bottles.

Built with Nuxt 3 (Vue) and three.js.

## Run

```bash
npm install
npm run dev        # http://localhost:3100
npm run generate   # static site in .output/public
```

## Where things are

- `composables/useOils.ts` — products, prices, sizes, bottle styles
- `lib/bottleScene.ts` — real-time 3D glass bottles, oil flow ribbons and drops
- `components/ShowcaseHero.vue` — pinned scroll showcase (colour panels, glass buy card, switcher)
- `components/OilBottle.vue` — 2D SVG bottles used in product cards and cart
- `plugins/motion.ts` — scroll animations (`v-reveal`, `v-split`, `v-count`, `v-parallax`)
- `assets/css/main.css` — styles

Prices, reviews and the FSSAI number are placeholders.
