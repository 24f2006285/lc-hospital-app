<template>
  <section>
    <h1>See the right doctor, at a time that suits you</h1>
    <p>Choose a department, pick a free time in the next 7 days, and keep every prescription in one place.</p>
    <div class="row">
      <router-link class="btn primary" to="/register">Create a patient account</router-link>
      <router-link class="btn" to="/login">Sign in</router-link>
    </div>
    <p class="small muted">Doctors: the hospital admin creates your account and emails your sign-in details.</p>
  </section>
</template>

<style scoped>
section { display: grid; gap: var(--space-5); max-width: 620px; }
h1 { font-size: clamp(1.9rem, 6vw, var(--font-size-3xl)); }
</style>
