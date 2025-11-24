<template>
  <div class="register">
    <div class="register-container">
      <div class="register-card">
        <h1>注册</h1>
        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label for="username">用户名</label>
            <input
              type="text"
              id="username"
              v-model="registerForm.username"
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
              v-model="registerForm.password"
              required
              placeholder="请输入密码"
              :class="{ 'error': fieldErrors.password }"
            />
            <div v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</div>
          </div>
          <div class="form-group">
            <label for="confirmPassword">确认密码</label>
            <input
              type="password"
              id="confirmPassword"
              v-model="registerForm.confirmPassword"
              required
              placeholder="请再次输入密码"
              :class="{ 'error': fieldErrors.confirmPassword }"
            />
            <div v-if="fieldErrors.confirmPassword" class="field-error">{{ fieldErrors.confirmPassword }}</div>
          </div>
          <div class="form-group">
            <label for="role">角色</label>
            <select id="role" v-model="registerForm.role" required @change="handleRoleChange" :class="{ 'error': fieldErrors.role }">
              <option value="">请选择角色</option>
              <option value="employer">招聘方</option>
              <option value="candidate">应聘方</option>
            </select>
            <div v-if="fieldErrors.role" class="field-error">{{ fieldErrors.role }}</div>
          </div>
          <div class="form-group">
            <label for="email">邮箱</label>
            <input
              type="email"
              id="email"
              v-model="registerForm.email"
              required
              placeholder="请输入邮箱"
              :class="{ 'error': fieldErrors.email }"
            />
            <div v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</div>
          </div>
          <div class="form-group">
            <label for="phone">手机号</label>
            <input
              type="tel"
              id="phone"
              v-model="registerForm.phone"
              required
              placeholder="请输入手机号"
              :class="{ 'error': fieldErrors.phone }"
            />
            <div v-if="fieldErrors.phone" class="field-error">{{ fieldErrors.phone }}</div>
          </div>
          <div v-if="registerForm.role === 'employer'" class="form-group">
            <label for="companyName">公司名称</label>
            <input
              type="text"
              id="companyName"
              v-model="registerForm.companyName"
              required
              placeholder="请输入公司名称"
              :class="{ 'error': fieldErrors.companyName }"
            />
            <div v-if="fieldErrors.companyName" class="field-error">{{ fieldErrors.companyName }}</div>
          </div>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? '注册中...' : '注册' }}
          </button>
          <div v-if="error" class="error-message">{{ error }}</div>
        </form>
        <div class="register-footer">
          <p>已有账号？<router-link to="/login">立即登录</router-link></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { FormValidator, validationSchemas } from '../utils/validation';

const router = useRouter();
const userStore = useUserStore();

const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  role: '',
  email: '',
  phone: '',
  companyName: ''
});

const loading = ref(false);
const error = ref('');
const fieldErrors = ref({});

const handleRoleChange = () => {
  // 如果切换到应聘方，清空公司名称
  if (registerForm.value.role !== 'employer') {
    registerForm.value.companyName = '';
  }
};

const handleRegister = async () => {
  // 重置错误状态
  error.value = '';
  fieldErrors.value = {};
  
  // 使用验证工具验证表单
  const validator = new FormValidator(validationSchemas.register);
  const isValid = validator.validateForm(registerForm.value);
  
  if (!isValid) {
    fieldErrors.value = validator.getErrors();
    error.value = '请检查输入信息';
    return;
  }

  loading.value = true;

  try {
    const result = await userStore.register(registerForm.value);
    
    if (result.success) {
      // 注册成功，跳转到登录页面
      router.push('/login');
    } else {
      error.value = result.error || '注册失败，请稍后再试';
      
      // 如果有字段错误，显示字段错误
      if (result.errors) {
        fieldErrors.value = result.errors;
      }
    }
  } catch (err) {
    error.value = '注册过程中发生错误，请稍后再试';
    console.error('Register error:', err);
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
.register {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
  position: relative;
  overflow: hidden;
  padding: 2rem 0;
}

.register::before {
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

.register-container {
  width: 100%;
  max-width: 450px;
  padding: 0 1rem;
  position: relative;
  z-index: 2;
}

.register-card {
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  padding: 2.5rem;
  animation: fadeInUp 0.8s ease-out;
  border: 1px solid rgba(255, 255, 255, 0.2);
  max-height: 90vh;
  overflow-y: auto;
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
  background: linear-gradient(to right, #2ecc71, #27ae60);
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
  border-color: #2ecc71;
  box-shadow: 0 0 0 3px rgba(46, 204, 113, 0.2);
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
  box-shadow: 0 4px 15px rgba(46, 204, 113, 0.3);
}

.btn-primary {
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(46, 204, 113, 0.4);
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

.register-footer {
  margin-top: 2rem;
  text-align: center;
  font-size: 0.9rem;
  color: #6c757d;
}

.register-footer a {
  color: #2ecc71;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.register-footer a:hover {
  color: #27ae60;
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
@media (max-width: 768px) {
  .register {
    padding: 1rem 0;
  }
  
  .register-container {
    max-width: 100%;
    padding: 0 0.5rem;
  }
  
  .register-card {
    padding: 1.5rem;
    border-radius: 12px;
    max-height: 95vh;
    margin: 0.5rem;
  }
  
  h1 {
    font-size: 1.8rem;
    margin-bottom: 1.5rem;
  }
  
  .form-group {
    margin-bottom: 1.2rem;
  }
  
  label {
    font-size: 0.85rem;
    margin-bottom: 0.4rem;
  }
  
  input, select {
    padding: 0.8rem;
    font-size: 0.95rem;
  }
  
  .btn {
    padding: 0.9rem;
    font-size: 0.95rem;
    margin-top: 0.8rem;
  }
  
  .register-footer {
    margin-top: 1.5rem;
    font-size: 0.85rem;
  }
}

@media (max-width: 480px) {
  .register {
    padding: 0;
  }
  
  .register-container {
    padding: 0;
  }
  
  .register-card {
    padding: 1.2rem;
    border-radius: 0;
    min-height: 100vh;
    max-height: 100vh;
    margin: 0;
    box-shadow: none;
  }
  
  h1 {
    font-size: 1.6rem;
    margin-bottom: 1.2rem;
  }
  
  .form-group {
    margin-bottom: 1rem;
  }
  
  input, select {
    padding: 0.75rem;
    font-size: 0.9rem;
  }
  
  .btn {
    padding: 0.85rem;
    font-size: 0.9rem;
  }
}

/* 滚动条样式 */
.register-card::-webkit-scrollbar {
  width: 6px;
}

.register-card::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.register-card::-webkit-scrollbar-thumb {
  background: rgba(46, 204, 113, 0.3);
  border-radius: 3px;
}

.register-card::-webkit-scrollbar-thumb:hover {
  background: rgba(46, 204, 113, 0.5);
}
</style>