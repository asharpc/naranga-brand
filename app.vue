<template>
  <AppLoader />
  <AnnounceBar />
  <SiteHeader />
  <NuxtPage />
  <ClientOnly>
    <CartDrawer />
  </ClientOnly>
  <ToastMsg />
</template>
