<template>
  <div class="forgot-panel">
    <div class="panel-header">
      <h2>找回密码</h2>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <p>输入你的邮箱，我们会发送一个重置链接到你的邮箱。</p>

    <form @submit.prevent="handleSend">
      <label>
        邮箱
        <input v-model="email" type="email" placeholder="你的邮箱" required />
      </label>
      <button class="send-btn" type="submit">发送重置链接</button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const email = ref('')
const handleSend = () => {
  alert(`我们已准备向 ${email.value} 发送密码重置链接（接口待开发）。`)
}
</script>

<style scoped>
.forgot-panel {
  margin-top: 24px;
  border-radius: 24px;
  background: #fff7ff;
  border: 1px dashed #d6c1ff;
  padding: 22px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

h2 {
  margin: 0;
  font-size: 1.2rem;
  color: #6d3bff;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: #f0e6ff;
  color: #6d3bff;
  font-size: 1.25rem;
  cursor: pointer;
}

p {
  margin: 14px 0 0;
  color: #7d6fa6;
  line-height: 1.6;
}

label {
  display: grid;
  gap: 10px;
  margin-top: 16px;
  color: #5f4e8b;
}

input {
  width: 100%;
  border-radius: 18px;
  border: 1px solid #dbc9ff;
  padding: 14px 16px;
  background: #fcf5ff;
}

.send-btn {
  width: 100%;
  margin-top: 16px;
  border: none;
  padding: 14px 0;
  border-radius: 18px;
  background: #8d6bff;
  color: white;
  font-weight: 700;
  cursor: pointer;
}
</style>
