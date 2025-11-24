<template>
  <div class="job-detail">
    <div class="container">
      <div v-if="loading" class="loading">加载中...</div>
      
      <div v-else-if="!job" class="not-found">
        <h1>职位不存在</h1>
        <p>抱歉，您查找的职位不存在或已被删除。</p>
        <router-link to="/jobs" class="btn btn-primary">返回职位列表</router-link>
      </div>
      
      <div v-else class="job-content">
        <div class="job-header">
          <h1>{{ job.title }}</h1>
          <div class="company-info">
            <h2>{{ job.companyName }}</h2>
          </div>
          <div class="job-meta">
            <div class="meta-item">
              <span class="icon">💰</span>
              <span>{{ job.salaryRange }}</span>
            </div>
            <div class="meta-item">
              <span class="icon">📍</span>
              <span>{{ job.location }}</span>
            </div>
            <div class="meta-item">
              <span class="icon">📚</span>
              <span>{{ job.experience }}</span>
            </div>
            <div class="meta-item">
              <span class="icon">🎓</span>
              <span>{{ job.education }}</span>
            </div>
          </div>
          <div class="job-actions">
            <router-link to="/jobs" class="btn btn-outline">返回列表</router-link>
            <router-link 
              v-if="canApplyJobs" 
              :to="`/apply/${job.id}`" 
              class="btn btn-primary"
            >
              申请职位
            </router-link>
          </div>
        </div>
        
        <div class="job-description">
          <h3>职位描述</h3>
          <div class="description-content">
            <p>{{ job.description }}</p>
          </div>
        </div>
        
        <div class="job-requirements">
          <h3>职位要求</h3>
          <div class="requirements-content">
            <ul>
              <li>工作经验：{{ job.experience }}</li>
              <li>学历要求：{{ job.education }}</li>
              <li>工作地点：{{ job.location }}</li>
            </ul>
          </div>
        </div>
        
        <div class="job-footer">
          <p>发布时间：{{ formatDate(job.createdAt) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useJobStore } from '../stores/job';
import { useUserStore } from '../stores/user';
import { usePermissions } from '../composables/usePermissions';

const route = useRoute();
const jobStore = useJobStore();
const userStore = useUserStore();
const { canApplyJobs } = usePermissions();

const jobId = computed(() => route.params.id);
const loading = computed(() => jobStore.loading);
const job = computed(() => jobStore.currentJob);
const isLoggedIn = computed(() => userStore.isLoggedIn);
const isCandidate = computed(() => userStore.isCandidate);

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// 加载职位详情
const loadJobDetail = async () => {
  await jobStore.fetchJob(jobId.value);
};

onMounted(() => {
  loadJobDetail();
});
</script>

<style scoped>
.job-detail {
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

.job-content {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.job-header {
  padding: 2rem;
  border-bottom: 1px solid #eee;
}

.job-header h1 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.company-info h2 {
  color: #3498db;
  margin: 0.5rem 0 1.5rem 0;
  font-weight: 400;
}

.job-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.meta-item {
  display: flex;
  align-items: center;
}

.icon {
  margin-right: 0.5rem;
  font-size: 1.1rem;
}

.job-actions {
  display: flex;
  gap: 1rem;
}

.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-outline {
  border: 1px solid #3498db;
  color: #3498db;
}

.btn-outline:hover {
  background-color: #3498db;
  color: white;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover {
  background-color: #2980b9;
}

.job-description, .job-requirements {
  padding: 2rem;
  border-bottom: 1px solid #eee;
}

.job-description:last-child, .job-requirements:last-child {
  border-bottom: none;
}

.job-description h3, .job-requirements h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.description-content p {
  line-height: 1.6;
  color: #555;
}

.requirements-content ul {
  list-style-type: none;
  padding: 0;
}

.requirements-content li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.requirements-content li:last-child {
  border-bottom: none;
}

.job-footer {
  padding: 1.5rem 2rem;
  background-color: #f8f9fa;
  color: #6c757d;
  font-size: 0.9rem;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 1rem;
}
</style>