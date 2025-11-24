<template>
  <div class="login">
    <div class="login-container">
      <div class="login-card">
        <h1>登录</h1>
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="username">用户名</label>
            <input
              type="text"
              id="username"
              v-model="loginForm.username"
              required
              placeholder="请输入用户名"
              :class="{ 'error': fieldErrors.username }"
            />
            <div v-if="fieldErrors.username" class="field-error">{{ fieldErrors.username }}</div>
          </div>
          <div class="form-group">
            <label for="password">密码</label>
            <input
              type="password"
              id="password"
              v-model="loginForm.password"
              required
              placeholder="请输入密码"
              :class="{ 'error': fieldErrors.password }"
            />
            <div v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</div>
          </div>
          <div class="form-group">
            <label for="role">角色</label>
            <select id="role" v-model="loginForm.role" required :class="{ 'error': fieldErrors.role }">
              <option value="">请选择角色</option>
              <option value="employer">招聘方</option>
              <option value="candidate">应聘方</option>
              <option value="admin">管理员</option>
            </select>
            <div v-if="fieldErrors.role" class="field-error">{{ fieldErrors.role }}</div>
          </div>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? '登录中...' : '登录' }}
          </button>
          <div v-if="error" class="error-message">{{ error }}</div>
        </form>
        <div class="login-footer">
          <p>还没有账号？<router-link to="/register">立即注册</router-link></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '../stores/user';
import { FormValidator, validationSchemas } from '../utils/validation';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const loginForm = ref({
  username: '',
  password: '',
  role: ''
});

const loading = ref(false);
const error = ref('');
const fieldErrors = ref({});

const handleLogin = async () => {
  // 重置错误状态
  error.value = '';
  fieldErrors.value = {};
  
  // 使用验证工具验证表单
  const validator = new FormValidator(validationSchemas.login);
  const isValid = validator.validateForm(loginForm.value);
  
  if (!isValid) {
    fieldErrors.value = validator.getErrors();
    error.value = '请检查输入信息';
    return;
  }

  loading.value = true;

  try {
    const result = await userStore.login(
      loginForm.value.username, 
      loginForm.value.password, 
      loginForm.value.role
    );
    
    if (result.success) {
      // 登录成功，重定向到目标页面或默认页面
      const redirectPath = route.query.redirect || '/';
      router.push(redirectPath);
    } else {
      error.value = result.error || '登录失败，请检查用户名和密码';
      
      // 如果有字段错误，显示字段错误
      if (result.errors) {
        fieldErrors.value = result.errors;
      }
    }
  } catch (err) {
    error.value = '登录过程中发生错误，请稍后再试';
    console.error('Login error:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  // 如果用户已登录，重定向到首页
  if (userStore.isLoggedIn) {
    router.push('/');
  }
});
</script>

<style scoped>
.login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #3498db 0%, #2c3e50 100%);
  position: relative;
  overflow: hidden;
}

.login::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/></svg>');
  background-size: 100px 100px;
  z-index: 1;
}

.login-container {
  width: 100%;
  max-width: 420px;
  padding: 0 1rem;
  position: relative;
  z-index: 2;
}

.login-card {
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  padding: 2.5rem;
  animation: fadeInUp 0.8s ease-out;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

h1 {
  text-align: center;
  margin-bottom: 2rem;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 700;
  position: relative;
}

h1::after {
  content: '';
  display: block;
  width: 60px;
  height: 4px;
  background: linear-gradient(to right, #3498db, #2c3e50);
  margin: 0.8rem auto 0;
  border-radius: 2px;
}

.form-group {
  margin-bottom: 1.8rem;
  position: relative;
}

label {
  display: block;
  margin-bottom: 0.6rem;
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

input, select {
  width: 100%;
  padding: 0.9rem 1rem;
  border: 2px solid #e1e8ed;
  border-radius: 8px;
  font-size: 1rem;
  background-color: rgba(255, 255, 255, 0.8);
  transition: all 0.3s ease;
}

input:focus, select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
  background-color: white;
}

input.error, select.error {
  border-color: #dc3545;
  box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.2);
}

input::placeholder {
  color: #aab8c2;
}

.field-error {
  color: #dc3545;
  font-size: 0.8rem;
  margin-top: 0.3rem;
  animation: fadeIn 0.3s ease-in-out;
}

.btn {
  display: block;
  width: 100%;
  padding: 1rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 1rem;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
}

.btn-primary {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(52, 152, 219, 0.4);
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.error-message {
  margin-top: 1.5rem;
  padding: 1rem;
  background-color: rgba(248, 215, 218, 0.9);
  color: #721c24;
  border-radius: 8px;
  text-align: center;
  font-size: 0.9rem;
  border-left: 4px solid #dc3545;
  animation: shake 0.5s ease-in-out;
}

.login-footer {
  margin-top: 2rem;
  text-align: center;
  font-size: 0.9rem;
  color: #6c757d;
}

.login-footer a {
  color: #3498db;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.login-footer a:hover {
  color: #2980b9;
  text-decoration: underline;
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    max-width: 100%;
  }
  
  .login-card {
    padding: 2rem 1.5rem;
    border-radius: 0;
  }
  
  h1 {
    font-size: 1.8rem;
  }
}
</style>