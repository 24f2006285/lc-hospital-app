<template>
  <div class="auth-shell">
    <header>
      <router-link class="brand" to="/">LC Hospital</router-link>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.auth-shell {
  max-width: 960px;
  min-height: 100svh;
  margin: 0 auto;
  padding: var(--space-5);
}
.brand {
  font-size: var(--font-size-lg);
  font-weight: 700;
  text-decoration: none;
}
main { padding-top: var(--space-10); }
</style>
