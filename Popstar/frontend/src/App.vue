<template>
  <main class="page-shell">
    <LoginPage
      v-if="currentView === 'login'"
      @switch-view="currentView = $event"
    />
    <RegisterPage
      v-else
      @switch-view="currentView = $event"
    />
  </main>
</template>

<script setup>
import { ref } from 'vue'
import LoginPage from './views/login/LoginPage.vue'
import RegisterPage from './views/login/RegisterPage.vue'

const currentView = ref('login')
</script>

<style>
.page-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #d8efff 0%, #eff8ff 35%, #f9fbff 100%);
  padding: 24px;
}
</style>
