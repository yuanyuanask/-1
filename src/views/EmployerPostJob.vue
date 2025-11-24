<template>
  <div class="post-job">
    <div class="container">
      <header class="page-header">
        <h1>发布新职位</h1>
        <p>填写以下信息来发布一个新的职位</p>
      </header>

      <div class="job-form-container">
        <form @submit.prevent="handleSubmit" class="job-form">
          <div class="form-group">
            <label for="title">职位名称</label>
            <input
              type="text"
              id="title"
              v-model="jobForm.title"
              required
              placeholder="例如：前端开发工程师"
            />
            <span v-if="errors.title" class="error-message">{{ errors.title }}</span>
          </div>

          <div class="form-group">
            <label for="department">部门</label>
            <input
              type="text"
              id="department"
              v-model="jobForm.department"
              placeholder="例如：技术部"
            />
          </div>

          <div class="form-group">
            <label for="location">工作地点</label>
            <input
              type="text"
              id="location"
              v-model="jobForm.location"
              required
              placeholder="例如：北京市朝阳区"
            />
            <span v-if="errors.location" class="error-message">{{ errors.location }}</span>
          </div>

          <div class="form-group">
            <label for="salaryRange">薪资范围</label>
            <input
              type="text"
              id="salaryRange"
              v-model="jobForm.salaryRange"
              required
              placeholder="例如：15K-25K"
            />
            <span v-if="errors.salaryRange" class="error-message">{{ errors.salaryRange }}</span>
          </div>

          <div class="form-group">
            <label for="experience">经验要求</label>
            <select id="experience" v-model="jobForm.experience" required>
              <option value="">请选择</option>
              <option value="不限">不限</option>
              <option value="应届生">应届生</option>
              <option value="1-3年">1-3年</option>
              <option value="3-5年">3-5年</option>
              <option value="5-10年">5-10年</option>
              <option value="10年以上">10年以上</option>
            </select>
            <span v-if="errors.experience" class="error-message">{{ errors.experience }}</span>
          </div>

          <div class="form-group">
            <label for="education">学历要求</label>
            <select id="education" v-model="jobForm.education" required>
              <option value="">请选择</option>
              <option value="不限">不限</option>
              <option value="大专">大专</option>
              <option value="本科">本科</option>
              <option value="硕士">硕士</option>
              <option value="博士">博士</option>
            </select>
            <span v-if="errors.education" class="error-message">{{ errors.education }}</span>
          </div>

          <div class="form-group">
            <label for="type">工作类型</label>
            <select id="type" v-model="jobForm.type" required>
              <option value="">请选择</option>
              <option value="全职">全职</option>
              <option value="兼职">兼职</option>
              <option value="实习">实习</option>
              <option value="远程">远程</option>
            </select>
            <span v-if="errors.type" class="error-message">{{ errors.type }}</span>
          </div>

          <div class="form-group">
            <label for="description">职位描述</label>
            <textarea
              id="description"
              v-model="jobForm.description"
              required
              rows="6"
              placeholder="请详细描述职位职责、要求等信息..."
            ></textarea>
            <span v-if="errors.description" class="error-message">{{ errors.description }}</span>
          </div>

          <div class="form-group">
            <label for="requirements">任职要求</label>
            <textarea
              id="requirements"
              v-model="jobForm.requirements"
              required
              rows="6"
              placeholder="请描述该职位的具体要求，如技能、经验等..."
            ></textarea>
            <span v-if="errors.requirements" class="error-message">{{ errors.requirements }}</span>
          </div>

          <div class="form-group">
            <label for="benefits">福利待遇</label>
            <textarea
              id="benefits"
              v-model="jobForm.benefits"
              rows="4"
              placeholder="请描述该职位的福利待遇，如五险一金、带薪年假等..."
            ></textarea>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
              {{ isSubmitting ? '发布中...' : '发布职位' }}
            </button>
            <router-link to="/employer/dashboard" class="btn btn-outline">
              取消
            </router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { useJobStore } from '../stores/job';

const router = useRouter();
const userStore = useUserStore();
const jobStore = useJobStore();

const isSubmitting = ref(false);
const errors = reactive({});

const jobForm = reactive({
  title: '',
  department: '',
  location: '',
  salaryRange: '',
  experience: '',
  education: '',
  type: '',
  description: '',
  requirements: '',
  benefits: ''
});

// 验证表单
const validateForm = () => {
  // 清空之前的错误
  Object.keys(errors).forEach(key => delete errors[key]);
  
  let isValid = true;
  
  if (!jobForm.title.trim()) {
    errors.title = '请输入职位名称';
    isValid = false;
  }
  
  if (!jobForm.location.trim()) {
    errors.location = '请输入工作地点';
    isValid = false;
  }
  
  if (!jobForm.salaryRange.trim()) {
    errors.salaryRange = '请输入薪资范围';
    isValid = false;
  }
  
  if (!jobForm.experience) {
    errors.experience = '请选择经验要求';
    isValid = false;
  }
  
  if (!jobForm.education) {
    errors.education = '请选择学历要求';
    isValid = false;
  }
  
  if (!jobForm.type) {
    errors.type = '请选择工作类型';
    isValid = false;
  }
  
  if (!jobForm.description.trim()) {
    errors.description = '请输入职位描述';
    isValid = false;
  }
  
  if (!jobForm.requirements.trim()) {
    errors.requirements = '请输入任职要求';
    isValid = false;
  }
  
  return isValid;
};

// 提交表单
const handleSubmit = async () => {
  if (!validateForm()) return;
  
  isSubmitting.value = true;
  
  try {
    const jobData = {
      ...jobForm,
      companyId: userStore.user.id,
      companyName: userStore.user.companyName || userStore.user.username,
      createdAt: new Date().toISOString(),
      status: 'active'
    };
    
    const result = await jobStore.createJob(jobData);
    
    if (result.success) {
      // 发布成功，跳转到职位管理页面
      router.push('/employer/jobs');
    } else {
      // 显示错误信息
      alert('发布失败：' + result.error);
    }
  } catch (error) {
    console.error('发布职位时出错:', error);
    alert('发布失败，请稍后重试');
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  // 确保用户已登录且是招聘方
  if (!userStore.isAuthenticated || !userStore.isEmployer) {
    router.push('/login');
  }
});
</script>

<style scoped>
.post-job {
  padding: 2rem 0;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: #6c757d;
}

.job-form-container {
  max-width: 800px;
  margin: 0 auto;
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.job-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.error-message {
  color: #e74c3c;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2980b9;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-outline {
  background-color: transparent;
  color: #3498db;
  border: 1px solid #3498db;
}

.btn-outline:hover {
  background-color: #3498db;
  color: white;
}

@media (max-width: 768px) {
  .post-job {
    padding: 1rem 0;
  }
  
  .page-header {
    margin-bottom: 1.5rem;
    padding: 0 1rem;
  }
  
  .page-header h1 {
    font-size: 1.8rem;
  }
  
  .job-form-container {
    max-width: 100%;
    margin: 0 0.5rem;
    padding: 1.5rem;
    border-radius: 8px;
  }
  
  .job-form {
    gap: 1.2rem;
  }
  
  .form-group {
    gap: 0.4rem;
  }
  
  .form-group label {
    font-size: 0.9rem;
  }
  
  .form-group input,
  .form-group select,
  .form-group textarea {
    padding: 0.7rem;
    font-size: 0.95rem;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 0.8rem;
    margin-top: 0.8rem;
  }
  
  .btn {
    padding: 0.8rem 1rem;
    font-size: 0.95rem;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .post-job {
    padding: 0.5rem 0;
  }
  
  .page-header {
    margin-bottom: 1rem;
    padding: 0 0.5rem;
  }
  
  .page-header h1 {
    font-size: 1.6rem;
  }
  
  .page-header p {
    font-size: 0.9rem;
  }
  
  .job-form-container {
    margin: 0 0.25rem;
    padding: 1rem;
    border-radius: 0;
    box-shadow: none;
  }
  
  .job-form {
    gap: 1rem;
  }
  
  .form-group {
    gap: 0.3rem;
  }
  
  .form-group label {
    font-size: 0.85rem;
  }
  
  .form-group input,
  .form-group select,
  .form-group textarea {
    padding: 0.65rem;
    font-size: 0.9rem;
  }
  
  .form-group textarea {
    min-height: 100px;
  }
  
  .form-actions {
    gap: 0.6rem;
    margin-top: 0.6rem;
  }
  
  .btn {
    padding: 0.75rem;
    font-size: 0.9rem;
  }
}
</style>