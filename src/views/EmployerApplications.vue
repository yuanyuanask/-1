<template>
  <div class="employer-applications">
    <div class="container">
      <header class="page-header">
        <h1>申请管理</h1>
        <p>查看和管理您收到的职位申请</p>
      </header>

      <div class="filters">
        <div class="filter-group">
          <label for="job-filter">职位筛选</label>
          <select id="job-filter" v-model="jobFilter">
            <option value="">全部职位</option>
            <option v-for="job in userJobs" :key="job.id" :value="job.id">
              {{ job.title }}
            </option>
          </select>
        </div>
        <div class="filter-group">
          <label for="status-filter">状态筛选</label>
          <select id="status-filter" v-model="statusFilter">
            <option value="">全部状态</option>
            <option value="pending">待处理</option>
            <option value="accepted">已接受</option>
            <option value="rejected">已拒绝</option>
          </select>
        </div>
        <div class="filter-group">
          <label for="search">搜索</label>
          <input
            type="text"
            id="search"
            v-model="searchQuery"
            placeholder="搜索申请人姓名或联系方式..."
          />
        </div>
      </div>

      <div class="applications-container">
        <div v-if="isLoading" class="loading">
          <p>加载中...</p>
        </div>
        <div v-else-if="filteredApplications.length === 0" class="empty-state">
          <p>{{ searchQuery || jobFilter || statusFilter ? '没有找到匹配的申请' : '您还没有收到任何申请' }}</p>
        </div>
        <div v-else class="applications-list">
          <div v-for="application in filteredApplications" :key="application.id" class="application-card">
            <div class="application-header">
              <div class="applicant-info">
                <h3>{{ getJobTitle(application.jobId) }}</h3>
                <p>申请人：{{ application.name }}</p>
                <p>联系方式：{{ application.contact }}</p>
                <p>申请时间：{{ formatDate(application.appliedAt) }}</p>
              </div>
              <div class="application-status">
                <span :class="['status-badge', `status-${application.status}`]">
                  {{ getStatusText(application.status) }}
                </span>
              </div>
            </div>
            <div class="application-content">
              <div class="application-section">
                <h4>个人简介</h4>
                <p>{{ application.introduction || '未填写' }}</p>
              </div>
              <div class="application-section">
                <h4>工作经验</h4>
                <p>{{ application.experience || '未填写' }}</p>
              </div>
              <div class="application-section">
                <h4>教育背景</h4>
                <p>{{ application.education || '未填写' }}</p>
              </div>
              <div v-if="application.resume" class="application-section">
                <h4>简历附件</h4>
                <a :href="application.resume" target="_blank" class="resume-link">
                  查看简历
                </a>
              </div>
            </div>
            <div class="application-actions">
              <button
                v-if="application.status === 'pending'"
                @click="updateApplicationStatus(application.id, 'accepted')"
                class="btn btn-sm btn-success"
              >
                接受
              </button>
              <button
                v-if="application.status === 'pending'"
                @click="updateApplicationStatus(application.id, 'rejected')"
                class="btn btn-sm btn-danger"
              >
                拒绝
              </button>
              <button
                v-if="application.status !== 'pending'"
                @click="updateApplicationStatus(application.id, 'pending')"
                class="btn btn-sm btn-outline"
              >
                重新设为待处理
              </button>
              <button @click="viewApplicationDetail(application)" class="btn btn-sm btn-outline">
                查看详情
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { useJobStore } from '../stores/job';
import { useApplicationStore } from '../stores/application';

const router = useRouter();
const userStore = useUserStore();
const jobStore = useJobStore();
const applicationStore = useApplicationStore();

const jobFilter = ref('');
const statusFilter = ref('');
const searchQuery = ref('');
const isLoading = ref(true);

// 获取当前用户的职位
const userJobs = computed(() => {
  return jobStore.jobs.filter(job => job.companyId === userStore.user?.id);
});

// 获取当前用户收到的申请
const userApplications = computed(() => {
  return applicationStore.applications.filter(app => {
    const job = jobStore.jobs.find(j => j.id === app.jobId);
    return job && job.companyId === userStore.user?.id;
  });
});

// 根据筛选条件过滤申请
const filteredApplications = computed(() => {
  let applications = userApplications.value;
  
  // 按职位筛选
  if (jobFilter.value) {
    applications = applications.filter(app => app.jobId === jobFilter.value);
  }
  
  // 按状态筛选
  if (statusFilter.value) {
    applications = applications.filter(app => app.status === statusFilter.value);
  }
  
  // 按搜索关键词筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    applications = applications.filter(app => 
      (app.name && app.name.toLowerCase().includes(query)) ||
      (app.contact && app.contact.toLowerCase().includes(query))
    );
  }
  
  // 按申请时间倒序排列
  return applications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
});

// 获取职位标题
const getJobTitle = (jobId) => {
  const job = jobStore.jobs.find(j => j.id === jobId);
  return job ? job.title : '未知职位';
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending': '待处理',
    'accepted': '已接受',
    'rejected': '已拒绝'
  };
  return statusMap[status] || '未知';
};

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 更新申请状态
const updateApplicationStatus = async (applicationId, status) => {
  const statusText = getStatusText(status);
  
  if (!confirm(`确定要将此申请状态更新为"${statusText}"吗？`)) {
    return;
  }
  
  try {
    const result = await applicationStore.updateApplicationStatus(applicationId, status);
    
    if (result.success) {
      // 申请状态更新成功
      console.log(`申请状态已更新为"${statusText}"`);
    } else {
      alert(`操作失败：${result.error}`);
    }
  } catch (error) {
    console.error('更新申请状态时出错:', error);
    alert('操作失败，请稍后重试');
  }
};

// 查看申请详情
const viewApplicationDetail = (application) => {
  router.push(`/applications/${application.id}`);
};

// 加载数据
const loadData = async () => {
  isLoading.value = true;
  try {
    await Promise.all([
      jobStore.fetchJobs(),
      applicationStore.fetchApplications()
    ]);
  } catch (error) {
    console.error('加载数据时出错:', error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  // 确保用户已登录且是招聘方
  if (!userStore.isAuthenticated || !userStore.isEmployer) {
    router.push('/login');
    return;
  }
  
  loadData();
});
</script>

<style scoped>
.employer-applications {
  padding: 2rem 0;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: #6c757d;
  margin: 0;
}

.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 600;
  color: #2c3e50;
}

.filter-group select,
.filter-group input {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.applications-container {
  margin-bottom: 2rem;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #6c757d;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #6c757d;
}

.applications-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.application-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.application-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
}

.applicant-info h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.25rem;
}

.applicant-info p {
  margin: 0.25rem 0;
  color: #495057;
}

.application-status {
  flex-shrink: 0;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-pending {
  background-color: #fff3cd;
  color: #856404;
}

.status-accepted {
  background-color: #d4edda;
  color: #155724;
}

.status-rejected {
  background-color: #f8d7da;
  color: #721c24;
}

.application-content {
  padding: 1.5rem;
}

.application-section {
  margin-bottom: 1.5rem;
}

.application-section:last-child {
  margin-bottom: 0;
}

.application-section h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1rem;
}

.application-section p {
  margin: 0;
  color: #495057;
  white-space: pre-wrap;
}

.resume-link {
  color: #3498db;
  text-decoration: none;
}

.resume-link:hover {
  text-decoration: underline;
}

.application-actions {
  display: flex;
  padding: 1rem 1.5rem;
  gap: 0.5rem;
  border-top: 1px solid #eee;
  flex-wrap: wrap;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 0.875rem;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover {
  background-color: #2980b9;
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

.btn-success {
  background-color: #2ecc71;
  color: white;
}

.btn-success:hover {
  background-color: #27ae60;
}

.btn-danger {
  background-color: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background-color: #c0392b;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .employer-applications {
    padding: 1rem 0;
  }
  
  .page-header {
    margin-bottom: 1rem;
  }
  
  .page-header h1 {
    font-size: 1.75rem;
  }
  
  .filters {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .filter-group label {
    margin-bottom: 0.25rem;
  }
  
  .filter-group select,
  .filter-group input {
    flex: 1;
    width: 100%;
  }
  
  .application-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .applicant-info h3 {
    font-size: 1.125rem;
  }
  
  .applicant-info p {
    font-size: 0.875rem;
  }
  
  .application-content {
    padding: 1rem;
  }
  
  .application-section {
    margin-bottom: 1rem;
  }
  
  .application-section h4 {
    font-size: 0.875rem;
  }
  
  .application-section p {
    font-size: 0.875rem;
  }
  
  .application-actions {
    justify-content: center;
    padding: 0.75rem 1rem;
  }
  
  .btn-sm {
    padding: 0.375rem 0.75rem;
    font-size: 0.75rem;
  }
}

@media (max-width: 480px) {
  .employer-applications {
    padding: 0.5rem 0;
  }
  
  .page-header {
    margin-bottom: 0.75rem;
  }
  
  .page-header h1 {
    font-size: 1.5rem;
  }
  
  .page-header p {
    font-size: 0.875rem;
  }
  
  .applications-container {
    margin-bottom: 1rem;
  }
  
  .applications-list {
    gap: 1rem;
  }
  
  .application-card {
    box-shadow: 0 1px 5px rgba(0, 0, 0, 0.1);
  }
  
  .application-header {
    padding: 1rem;
  }
  
  .applicant-info h3 {
    font-size: 1rem;
  }
  
  .applicant-info p {
    font-size: 0.8rem;
  }
  
  .status-badge {
    padding: 0.2rem 0.6rem;
    font-size: 0.7rem;
  }
  
  .application-content {
    padding: 0.75rem;
  }
  
  .application-section {
    margin-bottom: 0.75rem;
  }
  
  .application-section h4 {
    font-size: 0.8rem;
  }
  
  .application-section p {
    font-size: 0.8rem;
  }
  
  .application-actions {
    padding: 0.5rem 0.75rem;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .btn-sm {
    width: 100%;
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
  }
}
</style>