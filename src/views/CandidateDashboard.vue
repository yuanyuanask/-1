<template>
  <div class="candidate-dashboard">
    <div class="container">
      <header class="dashboard-header">
        <h1>应聘方控制台</h1>
        <p>欢迎回来，{{ user?.username }}</p>
      </header>

      <div class="dashboard-stats">
        <div class="stat-card">
          <div class="stat-number">{{ stats.appliedJobsCount }}</div>
          <div class="stat-label">已申请职位</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.pendingApplicationsCount }}</div>
          <div class="stat-label">待处理申请</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.acceptedApplicationsCount }}</div>
          <div class="stat-label">已接受申请</div>
        </div>
      </div>

      <div class="dashboard-actions">
        <router-link to="/jobs" class="btn btn-primary">
          浏览职位
        </router-link>
        <router-link to="/candidate/applications" class="btn btn-outline">
          我的申请
        </router-link>
      </div>

      <div class="dashboard-content">
        <div class="recent-section">
          <h2>最近的申请</h2>
          <div v-if="recentApplications.length === 0" class="empty-state">
            <p>您还没有申请任何职位</p>
            <router-link to="/jobs" class="btn btn-primary">
              浏览职位
            </router-link>
          </div>
          <div v-else class="application-list">
            <div v-for="application in recentApplications" :key="application.id" class="application-item">
              <div class="application-info">
                <h3>{{ getJobTitle(application.jobId) }}</h3>
                <p>申请时间：{{ formatDate(application.appliedAt) }}</p>
              </div>
              <div class="application-status">
                <span :class="['status-badge', `status-${application.status}`]">
                  {{ getStatusText(application.status) }}
                </span>
              </div>
              <div class="application-actions">
                <router-link :to="`/jobs/${application.jobId}`" class="btn btn-sm btn-outline">
                  查看职位
                </router-link>
                <router-link :to="`/candidate/applications`" class="btn btn-sm btn-outline">
                  查看详情
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <div class="recommended-section">
          <h2>推荐职位</h2>
          <div v-if="recommendedJobs.length === 0" class="empty-state">
            <p>暂无推荐职位</p>
          </div>
          <div v-else class="job-list">
            <div v-for="job in recommendedJobs" :key="job.id" class="job-item">
              <div class="job-info">
                <h3>{{ job.title }}</h3>
                <p>{{ job.companyName }} · {{ job.salaryRange }}</p>
                <p>{{ job.location }}</p>
              </div>
              <div class="job-actions">
                <router-link :to="`/jobs/${job.id}`" class="btn btn-sm btn-outline">
                  查看详情
                </router-link>
                <router-link :to="`/apply/${job.id}`" class="btn btn-sm btn-primary">
                  申请职位
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '../stores/user';
import { useJobStore } from '../stores/job';
import { useApplicationStore } from '../stores/application';

const userStore = useUserStore();
const jobStore = useJobStore();
const applicationStore = useApplicationStore();

const user = computed(() => userStore.user);
const jobs = computed(() => jobStore.jobs);
const applications = computed(() => applicationStore.applications);

// 统计数据
const stats = computed(() => {
  const userApplications = applications.value.filter(app => app.userId === user.value?.id);
  
  return {
    appliedJobsCount: userApplications.length,
    pendingApplicationsCount: userApplications.filter(app => app.status === 'pending').length,
    acceptedApplicationsCount: userApplications.filter(app => app.status === 'accepted').length
  };
});

// 最近的申请（最多5个）
const recentApplications = computed(() => {
  const userApplications = applications.value
    .filter(app => app.userId === user.value?.id)
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
  
  return userApplications.slice(0, 5);
});

// 推荐职位（最多5个，排除已申请的职位）
const recommendedJobs = computed(() => {
  const appliedJobIds = applications.value
    .filter(app => app.userId === user.value?.id)
    .map(app => app.jobId);
  
  const availableJobs = jobs.value.filter(job => !appliedJobIds.includes(job.id));
  
  // 简单的推荐逻辑：随机选择5个职位
  return availableJobs
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
});

// 获取职位标题
const getJobTitle = (jobId) => {
  const job = jobs.value.find(j => j.id === jobId);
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
    day: 'numeric'
  });
};

// 加载数据
const loadData = async () => {
  await Promise.all([
    jobStore.fetchJobs(),
    applicationStore.fetchApplications()
  ]);
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.candidate-dashboard {
  padding: 2rem 0;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  position: relative;
}

.candidate-dashboard::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 10% 20%, rgba(52, 152, 219, 0.05) 0%, transparent 20%),
    radial-gradient(circle at 90% 80%, rgba(46, 204, 113, 0.05) 0%, transparent 20%),
    radial-gradient(circle at 50% 50%, rgba(155, 89, 182, 0.03) 0%, transparent 50%);
  pointer-events: none;
  z-index: 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  position: relative;
  z-index: 1;
}

.dashboard-header {
  margin-bottom: 2rem;
  text-align: center;
  animation: fadeInDown 0.8s ease-out;
}

.dashboard-header h1 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(120deg, #3498db, #2ecc71);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0px 2px 1px rgba(0, 0, 0, 0.1);
}

.dashboard-header p {
  color: #6c757d;
  font-size: 1.1rem;
  font-weight: 500;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  text-align: center;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #3498db, #2ecc71);
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15);
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: #3498db;
  margin-bottom: 0.5rem;
  background: linear-gradient(120deg, #3498db, #2ecc71);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.stat-label {
  color: #6c757d;
  font-size: 0.9rem;
  font-weight: 500;
}

.dashboard-actions {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  justify-content: center;
}

.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.btn::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  z-index: -1;
}

.btn:hover::before {
  transform: translateX(0);
}

.btn-primary {
  background: linear-gradient(45deg, #3498db, #2ecc71);
  color: white;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.4);
}

.btn-outline {
  border: 1px solid #3498db;
  color: #3498db;
  background-color: transparent;
}

.btn-outline:hover {
  background: linear-gradient(45deg, #3498db, #2ecc71);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.4);
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  border-radius: 50px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
}

.recent-section, .recommended-section {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  transition: all 0.3s ease;
  animation: fadeInUp 0.8s ease-out;
}

.recent-section:hover, .recommended-section:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15);
}

.recent-section h2, .recommended-section h2 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
  position: relative;
}

.recent-section h2::after, .recommended-section h2::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #3498db, #2ecc71);
  border-radius: 3px;
}

.empty-state {
  text-align: center;
  padding: 2rem 0;
  color: #6c757d;
}

.application-list, .job-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.application-item, .job-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
  transition: all 0.3s ease;
  background-color: #f8f9fa;
}

.application-item:hover, .job-item:hover {
  background-color: #f0f2f5;
  transform: translateX(5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.application-info, .job-info {
  flex: 1;
}

.application-info h3, .job-info h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-weight: 600;
}

.application-info p, .job-info p {
  margin: 0.25rem 0;
  color: #6c757d;
  font-size: 0.9rem;
}

.application-actions, .job-actions {
  display: flex;
  gap: 0.5rem;
}

.application-status {
  margin-right: 1rem;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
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

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard-header h1 {
    font-size: 2rem;
  }
  
  .dashboard-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
  
  .stat-card {
    padding: 1rem;
  }
  
  .stat-number {
    font-size: 1.5rem;
  }
  
  .dashboard-actions {
    flex-direction: column;
  }
  
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .application-list, .job-list {
    padding: 1rem;
  }
  
  .application-item, .job-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
  }
  
  .application-actions, .job-actions {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .dashboard-stats {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    padding: 0.75rem;
  }
  
  .stat-number {
    font-size: 1.25rem;
  }
  
  .stat-label {
    font-size: 0.75rem;
  }
  
  .application-list, .job-list {
    padding: 0.75rem;
  }
  
  .application-item, .job-item {
    padding: 0.75rem;
  }
  
  .application-info h3, .job-info h3 {
    font-size: 1rem;
  }
  
  .application-info p, .job-info p {
    font-size: 0.875rem;
  }
  
  .btn {
    padding: 0.375rem 0.75rem;
    font-size: 0.75rem;
  }
}
</style>