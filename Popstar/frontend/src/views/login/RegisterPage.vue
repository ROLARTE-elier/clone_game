<template>
  <section class="register-shell">
    <div class="register-card">
      <div class="register-header">
        <span class="badge">Popstar</span>
        <h1>注册新账户</h1>
        <p>创建账号，保存进度，开始属于你的星星消除之旅。</p>
      </div>

      <form class="register-form" @submit.prevent="handleRegister">
        <label>
          邮箱
          <input v-model="email" type="email" placeholder="输入邮箱" required />
        </label>

        <label>
          密码
          <input v-model="password" type="password" placeholder="设置密码" required />
        </label>

        <label>
          确认密码
          <input v-model="confirmPassword" type="password" placeholder="再次输入密码" required />
        </label>

        <button class="submit-btn" type="submit">创建账号</button>
      </form>

      <p class="back-line">
        已有账号？
        <button type="button" @click="$emit('switch-view', 'login')">返回登录</button>
      </p>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const confirmPassword = ref('')

const handleRegister = () => {
  if (password.value !== confirmPassword.value) {
    alert('两次输入的密码不一致，请检查。')
    return
  }

  alert(`准备注册：\n邮箱：${email.value}\n密码：${password.value}`)
}
</script>

<style scoped>
.register-shell {
  width: min(100%, 520px);
  padding: 24px;
}

.register-card {
  border-radius: 32px;
  padding: 40px;
  background: linear-gradient(180deg, #fdfcff 0%, #eef5ff 100%);
  box-shadow: 0 28px 70px rgba(97, 103, 183, 0.12);
}

.register-header {
  margin-bottom: 32px;
}

.badge {
  display: inline-flex;
  padding: 8px 16px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4f4ecb;
  font-weight: 700;
  letter-spacing: 0.08em;
  font-size: 12px;
}

h1 {
  margin: 18px 0 12px;
  font-family: 'Bubblegum Sans', cursive;
  font-size: 2.3rem;
  color: #343a7c;
}

.register-header p {
  margin: 0;
  color: #6d7199;
  line-height: 1.7;
}

.register-form {
  display: grid;
  gap: 22px;
}

label {
  display: grid;
  gap: 10px;
  font-size: 0.95rem;
  color: #5d5e82;
}

input {
  width: 100%;
  border-radius: 18px;
  border: 1px solid #d9ddf3;
  padding: 16px 18px;
  background: #fff;
  font-size: 1rem;
  color: #3f4160;
  outline: none;
}

input:focus {
  border-color: #7f8cff;
}

.submit-btn {
  width: 100%;
  border: none;
  border-radius: 18px;
  padding: 16px 0;
  background: linear-gradient(135deg, #5d6dff 0%, #2b43ff 100%);
  color: white;
  font-weight: 700;
  cursor: pointer;
}

.back-line {
  margin-top: 18px;
  color: #7779a7;
}

.back-line button {
  border: none;
  background: transparent;
  color: #4b57ff;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
</style>
