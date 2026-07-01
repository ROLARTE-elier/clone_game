<template>
  <section class="login-shell">
    <div class="login-card">
      <aside class="hero-panel">
        <div class="hero-backdrop"></div>
        <div class="hero-graphic" aria-hidden="true">
          <div class="star-core"></div>
          <div class="star-trail"></div>
          <div class="star-spark star-spark-1"></div>
          <div class="star-spark star-spark-2"></div>
          <div class="star-spark star-spark-3"></div>
        </div>
        <div class="hero-copy">
          <span>欢迎来到</span>
          <h2>Popstar 星垂世界</h2>
          <p>在温柔的泡泡与涂鸦星光中，开始你的消除冒险。</p>
        </div>
      </aside>

      <div class="auth-panel">
        <div class="auth-header">
          <span class="badge">Popstar</span>
          <h1>星星消除登录</h1>
          <p>使用邮箱登录，开启一局轻松治愈的星星消除之旅。</p>
        </div>

        <form class="auth-form" @submit.prevent="handleLogin">
          <label>
            账号
            <input v-model="email" type="email" placeholder="输入邮箱" required />
          </label>

          <label>
            密码
            <input v-model="password" type="password" placeholder="输入密码" required />
          </label>

          <button class="submit-btn" type="submit">登录</button>
        </form>

        <p class="register-line">
          还没有账号？
          <button type="button" @click="$emit('switch-view', 'register')">注册一下吧</button>
        </p>

        <div class="footer-actions">
          <button type="button" @click="showForgot = true">忘记密码？</button>
        </div>

        <transition name="fade">
          <ForgotPassword v-if="showForgot" @close="showForgot = false" />
        </transition>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import ForgotPassword from './ForgotPassword.vue'

const email = ref('')
const password = ref('')
const showForgot = ref(false)

const handleLogin = () => {
  alert(`准备登录：\n邮箱：${email.value}\n密码：${password.value}`)
}
</script>

<style scoped>
.login-shell {
  width: min(100%, 1100px);
  padding: 28px;
}

.login-card {
  display: grid;
  grid-template-columns: 30% 70%;
  min-height: 680px;
  border-radius: 36px;
  overflow: hidden;
  box-shadow: 0 35px 90px rgba(56, 82, 145, 0.12);
  background: linear-gradient(90deg, #65b8ff 0%, #7bccff 30%, #eef6ff 40%, #f6f9ff 100%);
}

.hero-panel {
  position: relative;
  padding: 42px 28px;
  color: #fff;
  background: linear-gradient(135deg, #3f94ff 0%, #75d2ff 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 28px;
}

.hero-backdrop {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at top left, rgba(255,255,255,0.24), transparent 35%),
    radial-gradient(circle at 90% 20%, rgba(255,255,255,0.2), transparent 25%),
    rgba(41, 122, 225, 0.9);
}

.hero-panel > * {
  position: relative;
  z-index: 1;
}

.hero-graphic {
  position: relative;
  width: 170px;
  height: 170px;
  margin: 0 auto;
}

.star-core {
  position: absolute;
  inset: 24px;
  background: radial-gradient(circle, #fff 10%, #fff1c4 40%, #ffd067 62%, #ffb66e 100%);
  border-radius: 50%;
  box-shadow: 0 0 0 8px rgba(255,255,255,0.22), 0 30px 70px rgba(13, 68, 143, 0.18);
  animation: star-pulse 2.8s ease-in-out infinite;
}

.star-trail {
  position: absolute;
  left: 14%;
  top: 18%;
  width: 250px;
  height: 22px;
  border-radius: 999px;
  background: radial-gradient(circle at 10% 50%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.6) 18%, rgba(255,255,255,0.18) 45%, transparent 70%);
  transform: rotate(-17deg);
  filter: blur(1.4px);
  animation: trail-swing 4.5s ease-in-out infinite;
  overflow: hidden;
}

.star-trail::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(255,255,255,0.95), rgba(255,255,255,0.12) 40%, transparent 80%);
  opacity: 0.95;
}

.star-trail::after {
  content: '';
  position: absolute;
  right: 14px;
  top: 50%;
  width: 60px;
  height: 12px;
  border-radius: 999px;
  background: rgba(255,255,255,0.9);
  filter: blur(3px);
  transform: translateY(-50%);
}

.star-core::before,
.star-core::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 120%;
  height: 120%;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.star-core::before {
  background: rgba(255,255,255,0.18);
}

.star-core::after {
  width: 86px;
  height: 86px;
  background: rgba(255,255,255,0.34);
}

.star-spark {
  position: absolute;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(255,255,255,0.96);
  box-shadow: 0 0 20px rgba(255,255,255,0.85);
  animation: spark-float 3s ease-in-out infinite;
}

.star-spark-1 {
  left: 18%;
  top: 12%;
}

.star-spark-2 {
  left: 72%;
  top: 28%;
}

.star-spark-3 {
  left: 40%;
  top: 82%;
}

.hero-copy {
  text-align: center;
}

.hero-copy span {
  display: inline-block;
  font-size: 0.95rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  opacity: 0.85;
}

.hero-copy h2 {
  margin: 16px 0 12px;
  font-size: 2.6rem;
  line-height: 1.05;
  font-family: 'Bubblegum Sans', cursive;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

.hero-copy p {
  margin: 0;
  color: rgba(255,255,255,0.94);
  line-height: 1.7;
}

.auth-panel {
  padding: 48px 44px;
  background: linear-gradient(180deg, #f8f9ff 0%, #f0f4ff 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.auth-header {
  text-align: left;
  margin-bottom: 32px;
}

.badge {
  display: inline-flex;
  padding: 8px 18px;
  border-radius: 999px;
  background: #eff2ff;
  color: #5a4ecc;
  font-weight: 700;
  letter-spacing: 0.08em;
  font-size: 12px;
}

h1 {
  margin: 18px 0 10px;
  font-family: 'Bubblegum Sans', cursive;
  font-size: 2.6rem;
  color: #2f3173;
}

.auth-header p {
  margin: 0;
  color: #6d7099;
  line-height: 1.7;
}

.auth-form {
  display: grid;
  gap: 22px;
}

label {
  display: grid;
  gap: 10px;
  font-size: 0.95rem;
  color: #5d5f81;
}

input {
  width: 100%;
  border-radius: 18px;
  border: 1px solid #d8dbf2;
  padding: 16px 18px;
  background: #fff;
  font-size: 1rem;
  color: #3f4160;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

input:focus {
  border-color: #7f87ff;
  box-shadow: 0 0 0 5px rgba(127, 135, 255, 0.12);
}

.submit-btn {
  width: 100%;
  border: none;
  border-radius: 18px;
  padding: 16px 0;
  background: linear-gradient(135deg, #6c75ff 0%, #4150ff 100%);
  color: white;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  box-shadow: 0 18px 30px rgba(36, 57, 174, 0.18);
}

.register-line {
  margin: 18px 0 0;
  font-size: 0.95rem;
  color: #7779a7;
}

.register-line button {
  border: none;
  background: transparent;
  color: #4b57ff;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}

.footer-actions {
  margin-top: 18px;
  text-align: center;
}

.footer-actions button {
  background: transparent;
  border: none;
  color: #6a67b7;
  font-weight: 600;
  cursor: pointer;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes star-pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
}

@keyframes trail-swing {
  0%, 100% {
    transform: rotate(-16deg) translateX(0);
  }
  50% {
    transform: rotate(-18deg) translateX(10px);
  }
}

@keyframes spark-float {
  0%, 100% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  50% {
    transform: translateY(-10px) scale(1.15);
    opacity: 0.78;
  }
}

.star-spark-1 {
  left: 18%;
  top: 12%;
  animation-delay: 0s;
}

.star-spark-2 {
  left: 72%;
  top: 28%;
  animation-delay: 0.8s;
}

.star-spark-3 {
  left: 40%;
  top: 82%;
  animation-delay: 1.4s;
}

@media (max-width: 980px) {
  .login-card {
    grid-template-columns: 1fr;
  }

  .hero-panel {
    min-height: 280px;
  }
}
</style>
