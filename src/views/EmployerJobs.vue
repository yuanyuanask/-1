<template>
  <div class="employer-jobs">
    <div class="container">
      <header class="page-header">
        <h1>职位管理</h1>
        <p>管理您发布的所有职位</p>
        <router-link to="/employer/post-job" class="btn btn-primary">
          发布新职位
        </router-link>
      </header>

      <div class="filters">
        <div class="filter-group">
          <label for="status-filter">状态筛选</label>
          <select id="status-filter" v-model="statusFilter">
            <option value="">全部</option>
            <option value="active">招聘中</option>
            <option value="closed">已关闭</option>
          </select>
        </div>
        <div class="filter-group">
          <label for="search">搜索</label>
          <input
            type="text"
            id="search"
            v-model="searchQuery"
            placeholder="搜索职位名称或地点..."
          />
        </div>
      </div>

      <div class="jobs-container">
        <div v-if="isLoading" class="loading">
          <p>加载中...</p>
        </div>
        <div v-else-if="filteredJobs.length === 0" class="empty-state">
          <p>{{ searchQuery ? '没有找到匹配的职位' : '您还没有发布任何职位' }}</p>
          <router-link v-if="!searchQuery" to="/employer/post-job" class="btn btn-primary">
            发布第一个职位
          </router-link>
        </div>
        <div v-else class="jobs-list">
          <div v-for="job in filteredJobs" :key="job.id" class="job-card">
            <div class="job-header">
              <h3>{{ job.title }}</h3>
              <span :class="['status-badge', `status-${job.status}`]">
                {{ getStatusText(job.status) }}
              </span>
            </div>
            <div class="job-details">
              <p><strong>部门：</strong>{{ job.department || '未设置' }}</p>
              <p><strong>地点：</strong>{{ job.location }}</p>
              <p><strong>薪资：</strong>{{ job.salaryRange }}</p>
              <p><strong>经验：</strong>{{ job.experience }}</p>
              <p><strong>学历：</strong>{{ job.education }}</p>
              <p><strong>类型：</strong>{{ job.type }}</p>
            </div>
            <div class="job-stats">
              <div class="stat">
                <span class="stat-number">{{ getJobApplicationsCount(job.id) }}</span>
                <span class="stat-label">收到申请</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{ getPendingApplicationsCount(job.id) }}</span>
                <span class="stat-label">待处理</span>
              </div>
            </div>
            <div class="job-actions">
              <router-link :to="`/jobs/${job.id}`" class="btn btn-sm btn-outline">
                查看
              </router-link>
              <router-link :to="`/employer/jobs/${job.id}/edit`" class="btn btn-sm btn-outline">
                编辑
              </router-link>
              <button
                @click="toggleJobStatus(job)"
                :class="['btn', 'btn-sm', job.status === 'active' ? 'btn-warning' : 'btn-success']"
              >
                {{ job.status === 'active' ? '关闭' : '重新开启' }}
              </button>
              <button @click="confirmDeleteJob(job)" class="btn btn-sm btn-danger">
                删除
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

const statusFilter = ref('');
const searchQuery = ref('');
const isLoading = ref(true);

// 获取当前用户的职位
const userJobs = computed(() => {
  return jobStore.jobs.filter(job => job.companyId === userStore.user?.id);
});

// 根据筛选条件过滤职位
const filteredJobs = computed(() => {
  let jobs = userJobs.value;
  
  // 按状态筛选
  if (statusFilter.value) {
    jobs = jobs.filter(job => job.status === statusFilter.value);
  }
  
  // 按搜索关键词筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    jobs = jobs.filter(job => 
      job.title.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query)
    );
  }
  
  return jobs;
});

// 获取职位申请数量
const getJobApplicationsCount = (jobId) => {
  return applicationStore.applications.filter(app => app.jobId === jobId).length;
};

// 获取职位待处理申请数量
const getPendingApplicationsCount = (jobId) => {
  return applicationStore.applications.filter(
    app => app.jobId === jobId && app.status === 'pending'
  ).length;
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'active': '招聘中',
    'closed': '已关闭'
  };
  return statusMap[status] || '未知';
};

// 切换职位状态
const toggleJobStatus = async (job) => {
  const newStatus = job.status === 'active' ? 'closed' : 'active';
  const actionText = newStatus === 'active' ? '重新开启' : '关闭';
  
  if (!confirm(`确定要${actionText}职位"${job.title}"吗？`)) {
    return;
  }
  
  try {
    const result = await jobStore.updateJob(job.id, { status: newStatus });
    
    if (result.success) {
      // 职位状态更新成功
      console.log(`职位"${job.title}"已${actionText}`);
    } else {
      alert(`操作失败：${result.error}`);
    }
  } catch (error) {
    console.error('更新职位状态时出错:', error);
    alert('操作失败，请稍后重试');
  }
};

// 确认删除职位
const confirmDeleteJob = async (job) => {
  if (!confirm(`确定要删除职位"${job.title}"吗？此操作不可恢复。`)) {
    return;
  }
  
  try {
    const result = await jobStore.deleteJob(job.id);
    
    if (result.success) {
      // 职位删除成功
      console.log(`职位"${job.title}"已删除`);
    } else {
      alert(`删除失败：${result.error}`);
    }
  } catch (error) {
    console.error('删除职位时出错:', error);
    alert('删除失败，请稍后重试');
  }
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
.employer-jobs {
  padding: 2rem 0;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-header h1 {
  color: #2c3e50;
  margin: 0;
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

.jobs-container {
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

.jobs-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.job-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.job-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0;
}

.job-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.25rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-active {
  background-color: #d4edda;
  color: #155724;
}

.status-closed {
  background-color: #f8d7da;
  color: #721c24;
}

.job-details {
  padding: 1rem 1.5rem;
}

.job-details p {
  margin: 0.25rem 0;
  color: #495057;
}

.job-stats {
  display: flex;
  padding: 0 1.5rem;
}

.stat {
  flex: 1;
  text-align: center;
  padding: 0.75rem 0;
  border-top: 1px solid #eee;
}

.stat:first-child {
  border-right: 1px solid #eee;
}

.stat-number {
  display: block;
  font-size: 1.25rem;
  font-weight: 700;
  color: #3498db;
}

.stat-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.job-actions {
  display: flex;
  padding: 1rem 1.5rem 1.5rem;
  gap: 0.5rem;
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

.btn-warning {
  background-color: #f39c12;
  color: white;
}

.btn-warning:hover {
  background-color: #e67e22;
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
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filters {
    flex-direction: column;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .filter-group select,
  .filter-group input {
    flex: 1;
  }
  
  .jobs-list {
    grid-template-columns: 1fr;
  }
}
</style>