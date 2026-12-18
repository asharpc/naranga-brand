<template>
  <section id="shop" class="intro">
    <h2 v-split class="display">Your kitchen,<br>naturally</h2>
    <p v-reveal class="lead reveal">
      Coconut oils pressed from hand-picked, sun-dried copra. No chemicals, no blending, no shortcuts —
      just the honest oil your grandmother trusted, now in every size your home needs.
    </p>
    <ul v-reveal class="badges reveal">
      <li><b v-count="25000" />+ happy homes</li>
      <li>100% natural<br>&amp; unrefined</li>
      <li>Lab tested<br>every batch</li>
      <li>Pan-India<br>delivery</li>
    </ul>
    <div class="products">
      <ProductCard v-for="(o, i) in OILS" :key="o.id" :oil="o" :index="i" />
    </div>
  </section>
</template>
