<template>
  <div class="my-applications">
    <div class="container">
      <header class="page-header">
        <h1>我的申请</h1>
        <p>查看您提交的所有职位申请</p>
        <router-link to="/candidate/dashboard" class="btn btn-outline">
          返回控制台
        </router-link>
      </header>

      <div v-if="loading" class="loading">
        加载中...
      </div>

      <div v-else-if="userApplications.length === 0" class="empty-state">
        <h3>您还没有申请任何职位</h3>
        <p>浏览职位并提交申请来开始您的求职之旅</p>
        <router-link to="/jobs" class="btn btn-primary">
          浏览职位
        </router-link>
      </div>

      <div v-else class="applications-container">
        <div class="filter-controls">
          <div class="filter-group">
            <label for="statusFilter">按状态筛选:</label>
            <select id="statusFilter" v-model="selectedStatus">
              <option value="">所有状态</option>
              <option value="pending">待处理</option>
              <option value="accepted">已接受</option>
              <option value="rejected">已拒绝</option>
            </select>
          </div>
        </div>

        <div class="applications-list">
          <div v-for="application in filteredApplications" :key="application.id" class="application-card">
            <div class="application-header">
              <div class="job-info">
                <h3>{{ getJobTitle(application.jobId) }}</h3>
                <p>{{ getCompanyName(application.jobId) }}</p>
              </div>
              <div class="application-status">
                <span :class="['status-badge', `status-${application.status}`]">
                  {{ getStatusText(application.status) }}
                </span>
              </div>
            </div>
            
            <div class="application-details">
              <p><span class="label">申请时间:</span> {{ formatDate(application.appliedAt) }}</p>
              <p><span class="label">联系方式:</span> {{ application.contact }}</p>
              <div v-if="application.resume" class="resume-section">
                <p><span class="label">简历:</span></p>
                <div class="resume-content">
                  {{ application.resume }}
                </div>
              </div>
            </div>
            
            <div class="application-actions">
              <router-link :to="`/jobs/${application.jobId}`" class="btn btn-sm btn-outline">
                查看职位
              </router-link>
              <button @click="viewApplicationDetail(application)" class="btn btn-sm btn-outline">
                查看详情
              </button>
              <button @click="withdrawApplication(application)" class="btn btn-sm btn-danger">
                撤回申请
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 撤回确认对话框 -->
    <div v-if="showWithdrawDialog" class="modal-overlay" @click="closeWithdrawDialog">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>确认撤回</h3>
          <button @click="closeWithdrawDialog" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <p>确定要撤回对职位 "{{ getJobTitle(applicationToWithdraw?.jobId) }}" 的申请吗？</p>
          <p class="warning">撤回后，您将无法恢复此申请。</p>
        </div>
        <div class="modal-footer">
          <button @click="closeWithdrawDialog" class="btn btn-outline">
            取消
          </button>
          <button @click="confirmWithdraw" class="btn btn-danger" :disabled="isWithdrawing">
            {{ isWithdrawing ? '撤回中...' : '确认撤回' }}
          </button>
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

const loading = ref(true);
const selectedStatus = ref('');
const showWithdrawDialog = ref(false);
const applicationToWithdraw = ref(null);
const isWithdrawing = ref(false);

// 获取当前用户的申请
const userApplications = computed(() => {
  if (!userStore.user) return [];
  return applicationStore.applications.filter(app => app.userId === userStore.user.id);
});

// 过滤后的申请
const filteredApplications = computed(() => {
  let result = userApplications.value;
  
  if (selectedStatus.value) {
    result = result.filter(app => app.status === selectedStatus.value);
  }
  
  return result.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
});

// 获取职位标题
const getJobTitle = (jobId) => {
  const job = jobStore.jobs.find(j => j.id === jobId);
  return job ? job.title : '未知职位';
};

// 获取公司名称
const getCompanyName = (jobId) => {
  const job = jobStore.jobs.find(j => j.id === jobId);
  return job ? job.companyName : '未知公司';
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

// 查看申请详情
const viewApplicationDetail = (application) => {
  router.push(`/applications/${application.id}`);
};

// 撤回申请
const withdrawApplication = (application) => {
  if (application.status !== 'pending') {
    alert('只能撤回待处理的申请');
    return;
  }
  
  applicationToWithdraw.value = application;
  showWithdrawDialog.value = true;
};

// 关闭撤回对话框
const closeWithdrawDialog = () => {
  showWithdrawDialog.value = false;
  applicationToWithdraw.value = null;
};

// 确认撤回
const confirmWithdraw = async () => {
  if (!applicationToWithdraw.value) return;
  
  isWithdrawing.value = true;
  
  try {
    await applicationStore.deleteApplication(applicationToWithdraw.value.id);
    closeWithdrawDialog();
    alert('申请已撤回');
  } catch (error) {
    console.error('撤回申请失败:', error);
    alert('撤回申请失败，请重试');
  } finally {
    isWithdrawing.value = false;
  }
};

// 加载数据
const loadData = async () => {
  loading.value = true;
  try {
    await Promise.all([
      jobStore.fetchJobs(),
      applicationStore.fetchApplications()
    ]);
  } catch (error) {
    console.error('加载数据失败:', error);
    alert('加载数据失败，请刷新页面重试');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  // 检查用户是否为应聘方
  if (!userStore.user || userStore.user.role !== 'candidate') {
    router.push('/login');
    return;
  }
  
  loadData();
});
</script>

<style scoped>
.my-applications {
  padding: 2rem 0;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.loading, .empty-state {
  text-align: center;
  padding: 3rem 0;
  color: #6c757d;
}

.empty-state h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.filter-controls {
  margin-bottom: 1.5rem;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 500;
  color: #2c3e50;
}

.filter-group select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.filter-group select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.applications-list {
  display: grid;
  gap: 1.5rem;
}

.application-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
}

.application-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.job-info h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.job-info p {
  margin: 0;
  color: #6c757d;
}

.application-status {
  margin-left: 1rem;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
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

.application-details {
  margin-bottom: 1rem;
}

.application-details p {
  margin: 0.5rem 0;
  display: flex;
  align-items: flex-start;
}

.label {
  font-weight: 500;
  margin-right: 0.5rem;
  min-width: 80px;
}

.resume-section {
  margin-top: 1rem;
}

.resume-content {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 1rem;
  margin-top: 0.5rem;
  white-space: pre-wrap;
  font-size: 0.9rem;
  line-height: 1.5;
}

.application-actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s ease;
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

.btn-danger {
  background-color: #e74c3c;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: #c0392b;
}

.btn-danger:disabled {
  background-color: #f1948a;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
}

.modal-body {
  padding: 1.5rem;
}

.warning {
  color: #e74c3c;
  font-weight: 500;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #eee;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .applications-container {
    padding: 0 0.5rem;
  }
  
  .application-card {
    padding: 1rem;
  }
  
  .application-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
  
  .application-status {
    align-self: flex-end;
  }
  
  .application-details {
    margin-bottom: 0.75rem;
  }
  
  .application-details p {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .label {
    margin-bottom: 0.25rem;
  }
  
  .application-actions {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .modal {
    width: 95%;
  }
  
  .modal-header, .modal-body, .modal-footer {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .page-header {
    padding: 1rem 0;
  }
  
  .page-header h1 {
    font-size: 1.5rem;
  }
  
  .application-card {
    padding: 0.75rem;
  }
  
  .application-header {
    padding-bottom: 0.75rem;
  }
  
  .job-info h3 {
    font-size: 1rem;
  }
  
  .job-info p {
    font-size: 0.875rem;
  }
  
  .status-badge {
    padding: 0.2rem 0.6rem;
    font-size: 0.75rem;
  }
  
  .application-details p {
    font-size: 0.875rem;
  }
  
  .resume-content {
    padding: 0.75rem;
    font-size: 0.8rem;
  }
  
  .btn {
    padding: 0.375rem 0.75rem;
    font-size: 0.75rem;
  }
  
  .modal {
    width: 98%;
  }
  
  .modal-header h3 {
    font-size: 1.125rem;
  }
  
  .modal-body {
    padding: 0.75rem;
  }
  
  .modal-footer {
    padding: 0.75rem;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .modal-footer .btn {
    width: 100%;
  }
}
</style>