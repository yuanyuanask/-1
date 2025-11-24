<template>
  <div class="apply-job">
    <div class="container">
      <div v-if="loading" class="loading">加载中...</div>
      
      <div v-else-if="!job" class="not-found">
        <h1>职位不存在</h1>
        <p>抱歉，您查找的职位不存在或已被删除。</p>
        <router-link to="/jobs" class="btn btn-primary">返回职位列表</router-link>
      </div>
      
      <div v-else class="apply-content">
        <div class="job-summary">
          <h1>申请职位</h1>
          <div class="job-info">
            <h2>{{ job.title }}</h2>
            <p>{{ job.companyName }}</p>
          </div>
        </div>
        
        <div class="application-form">
          <h3>填写申请信息</h3>
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="contact">联系方式</label>
              <input
                type="text"
                id="contact"
                v-model="applicationForm.contact"
                required
                placeholder="请输入您的联系方式（手机号或邮箱）"
                :class="{ 'error': fieldErrors.contact }"
              />
              <div v-if="fieldErrors.contact" class="field-error">
                {{ fieldErrors.contact }}
              </div>
            </div>
            
            <div class="form-group">
              <label for="message">申请留言</label>
              <textarea
                id="message"
                v-model="applicationForm.message"
                rows="5"
                placeholder="请简单介绍您的优势或对职位的期望（选填）"
                :class="{ 'error': fieldErrors.message }"
              ></textarea>
              <div v-if="fieldErrors.message" class="field-error">
                {{ fieldErrors.message }}
              </div>
            </div>
            
            <div class="form-actions">
              <router-link to="/jobs" class="btn btn-outline">取消</router-link>
              <button type="submit" class="btn btn-primary" :disabled="submitting">
                {{ submitting ? '提交中...' : '提交申请' }}
              </button>
            </div>
          </form>
        </div>
        
        <div v-if="error" class="error-message">{{ error }}</div>
        <div v-if="success" class="success-message">
          申请已成功提交！招聘方将会尽快与您联系。
          <router-link to="/jobs" class="btn btn-secondary">返回职位列表</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useJobStore } from '../stores/job';
import { useApplicationStore } from '../stores/application';
import { useUserStore } from '../stores/user';
import { FormValidator, validationSchemas } from '../utils/validation';

const route = useRoute();
const router = useRouter();
const jobStore = useJobStore();
const applicationStore = useApplicationStore();
const userStore = useUserStore();

const jobId = computed(() => route.params.jobId);
const loading = computed(() => jobStore.loading);
const job = computed(() => jobStore.currentJob);
const user = computed(() => userStore.user);

const applicationForm = ref({
  contact: '',
  message: ''
});

const submitting = ref(false);
const error = ref('');
const success = ref(false);
const fieldErrors = ref({});

// 提交申请
const handleSubmit = async () => {
  // 重置错误状态
  error.value = '';
  fieldErrors.value = {};
  
  // 使用验证工具验证表单
  const validator = new FormValidator(validationSchemas.applyJob);
  const isValid = validator.validateForm(applicationForm.value);
  
  if (!isValid) {
    fieldErrors.value = validator.getErrors();
    error.value = '请检查输入信息';
    return;
  }

  submitting.value = true;

  try {
    const applicationData = {
      userId: user.value.id,
      jobId: job.value.id,
      contact: applicationForm.value.contact,
      message: applicationForm.value.message,
      appliedAt: new Date().toISOString(),
      status: 'pending'
    };

    const result = await applicationStore.createApplication(applicationData);
    
    if (result.success) {
      success.value = true;
      // 清空表单
      applicationForm.value = {
        contact: '',
        message: ''
      };
    } else {
      error.value = result.error || '提交申请失败，请稍后再试';
      
      // 如果有字段错误，显示字段错误
      if (result.errors) {
        fieldErrors.value = result.errors;
      }
    }
  } catch (err) {
    error.value = '提交申请过程中发生错误，请稍后再试';
    console.error('Application error:', err);
  } finally {
    submitting.value = false;
  }
};

// 加载职位详情
const loadJobDetail = async () => {
  await jobStore.fetchJob(jobId.value);
};

// 初始化表单
const initializeForm = () => {
  if (user.value) {
    applicationForm.value.contact = user.value.phone || user.value.email || '';
  }
};

onMounted(async () => {
  // 检查用户是否已登录且是应聘方
  if (!userStore.isLoggedIn || !userStore.isCandidate) {
    router.push('/login');
    return;
  }

  await loadJobDetail();
  initializeForm();
});
</script>

<style scoped>
.apply-job {
  padding: 2rem 0;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.loading, .not-found {
  text-align: center;
  padding: 3rem 0;
  color: #6c757d;
}

.not-found h1 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.apply-content {
  max-width: 800px;
  margin: 0 auto;
}

.job-summary {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  margin-bottom: 2rem;
}

.job-summary h1 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.job-info h2 {
  color: #3498db;
  margin: 0 0 0.5rem 0;
}

.job-info p {
  color: #6c757d;
  margin: 0;
}

.application-form {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.application-form h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #2c3e50;
}

.form-group input, .form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group input:focus, .form-group textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.form-group input.error, .form-group textarea.error {
  border-color: #e74c3c;
  box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.2);
}

.field-error {
  color: #e74c3c;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  animation: fadeIn 0.3s ease-in-out;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
}

.btn-outline {
  border: 1px solid #3498db;
  color: #3498db;
  background-color: transparent;
}

.btn-outline:hover {
  background-color: #3498db;
  color: white;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2980b9;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
  margin-left: 1rem;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.error-message, .success-message {
  margin-top: 1.5rem;
  padding: 1rem;
  border-radius: 4px;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.success-message {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>