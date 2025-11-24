<template>
  <div class="application-detail">
    <div class="container">
      <div class="page-header">
        <div class="header-content">
          <h1>申请详情</h1>
          <p>查看申请的详细信息和状态</p>
        </div>
        <button class="btn btn-outline" @click="goBack">返回</button>
      </div>

      <div v-if="loading" class="loading">
        <p>加载中...</p>
      </div>

      <div v-else-if="error" class="error-message">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="fetchApplicationData">重试</button>
      </div>

      <div v-else-if="!application" class="empty-state">
        <h3>申请不存在</h3>
        <p>您查看的申请不存在或已被删除</p>
        <button class="btn btn-primary" @click="goBack">返回</button>
      </div>

      <div v-else class="application-content">
        <!-- 职位信息 -->
        <div class="section">
          <h2>职位信息</h2>
          <div class="job-info">
            <h3>{{ application.jobTitle }}</h3>
            <p><span class="label">公司:</span> {{ application.companyName }}</p>
            <p><span class="label">地点:</span> {{ application.location }}</p>
            <p><span class="label">薪资:</span> {{ application.salary }}</p>
            <p><span class="label">申请时间:</span> {{ formatDate(application.createdAt) }}</p>
          </div>
        </div>

        <!-- 申请人信息 -->
        <div class="section">
          <h2>申请人信息</h2>
          <div class="applicant-info">
            <p><span class="label">姓名:</span> {{ application.applicantName }}</p>
            <p><span class="label">邮箱:</span> {{ application.email }}</p>
            <p><span class="label">电话:</span> {{ application.phone }}</p>
            <p><span class="label">教育背景:</span> {{ application.education }}</p>
            <p><span class="label">工作经验:</span> {{ application.experience }}</p>
          </div>
        </div>

        <!-- 申请状态 -->
        <div class="section">
          <h2>申请状态</h2>
          <div class="status-info">
            <span :class="['status-badge', `status-${application.status}`]">
              {{ getStatusText(application.status) }}
            </span>
            <p v-if="application.updatedAt" class="status-update-time">
              最后更新: {{ formatDate(application.updatedAt) }}
            </p>
          </div>
        </div>

        <!-- 简历内容 -->
        <div class="section">
          <h2>简历内容</h2>
          <div class="resume-content">
            {{ application.resume }}
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="section actions" v-if="showActions">
          <h2>操作</h2>
          <div class="action-buttons">
            <button 
              v-if="application.status === 'pending' && canManageApplications" 
              class="btn btn-success" 
              @click="updateStatus('accepted')"
            >
              接受申请
            </button>
            <button 
              v-if="application.status === 'pending' && canManageApplications" 
              class="btn btn-danger" 
              @click="updateStatus('rejected')"
            >
              拒绝申请
            </button>
            <button 
              v-if="application.status !== 'pending' && canManageApplications" 
              class="btn btn-outline" 
              @click="updateStatus('pending')"
            >
              重新设为待处理
            </button>
            <button 
              v-if="canWithdrawApplication" 
              class="btn btn-danger" 
              @click="confirmWithdraw"
            >
              撤回申请
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 撤回确认对话框 -->
    <div v-if="showWithdrawModal" class="modal-overlay" @click.self="cancelWithdraw">
      <div class="modal">
        <div class="modal-header">
          <h3>确认撤回</h3>
          <button class="close-btn" @click="cancelWithdraw">&times;</button>
        </div>
        <div class="modal-body">
          <p>您确定要撤回此申请吗？撤回后无法恢复。</p>
          <p class="warning">此操作不可撤销！</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="cancelWithdraw">取消</button>
          <button class="btn btn-danger" @click="withdrawApplication" :disabled="isWithdrawing">
            {{ isWithdrawing ? '撤回中...' : '确认撤回' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { useApplicationStore } from '../stores/application';
import { usePermissions } from '../composables/usePermissions';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const applicationStore = useApplicationStore();
const { canManageApplications, canWithdrawOwnApplication } = usePermissions();

const application = ref(null);
const loading = ref(false);
const error = ref(null);
const showWithdrawModal = ref(false);
const isWithdrawing = ref(false);

// 计算属性：是否显示操作按钮
const showActions = computed(() => {
  return canManageApplications.value || canWithdrawOwnApplication.value;
});

// 计算属性：是否可以撤回申请
const canWithdrawApplication = computed(() => {
  return canWithdrawOwnApplication.value && 
         application.value && 
         application.value.userId === userStore.user?.id &&
         application.value.status === 'pending';
});

// 获取申请数据
const fetchApplicationData = async () => {
  const applicationId = route.params.id;
  
  if (!applicationId) {
    error.value = '缺少申请ID';
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const result = await applicationStore.fetchApplication(applicationId);
    
    if (result.success) {
      application.value = applicationStore.currentApplication;
    } else {
      error.value = result.error || '获取申请详情失败';
    }
  } catch (err) {
    console.error('获取申请详情失败:', err);
    error.value = '获取申请详情失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};

// 更新申请状态
const updateStatus = async (status) => {
  if (!application.value) return;

  loading.value = true;
  error.value = null;

  try {
    const result = await applicationStore.updateApplicationStatus(application.value.id, status);
    
    if (result.success) {
      application.value = result.application;
    } else {
      error.value = result.error || '更新状态失败';
    }
  } catch (err) {
    console.error('更新申请状态失败:', err);
    error.value = '更新状态失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};

// 确认撤回申请
const confirmWithdraw = () => {
  showWithdrawModal.value = true;
};

// 取消撤回
const cancelWithdraw = () => {
  showWithdrawModal.value = false;
};

// 撤回申请
const withdrawApplication = async () => {
  if (!application.value) return;

  isWithdrawing.value = true;

  try {
    const result = await applicationStore.deleteApplication(application.value.id);
    
    if (result.success) {
      // 跳转回我的申请页面
      router.push('/my-applications');
    } else {
      error.value = result.error || '撤回申请失败';
      showWithdrawModal.value = false;
    }
  } catch (err) {
    console.error('撤回申请失败:', err);
    error.value = '撤回申请失败，请稍后重试';
    showWithdrawModal.value = false;
  } finally {
    isWithdrawing.value = false;
  }
};

// 返回上一页
const goBack = () => {
  router.back();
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

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending': '待处理',
    'accepted': '已接受',
    'rejected': '已拒绝'
  };
  
  return statusMap[status] || status;
};

onMounted(() => {
  // 检查用户是否已登录
  if (!userStore.isAuthenticated) {
    router.push('/login');
    return;
  }
  
  fetchApplicationData();
});
</script>

<style scoped>
.application-detail {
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

.header-content h1 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.header-content p {
  color: #6c757d;
  margin: 0;
}

.loading, .error-message, .empty-state {
  text-align: center;
  padding: 3rem 0;
  color: #6c757d;
}

.error-message {
  color: #e74c3c;
}

.application-content {
  display: grid;
  gap: 2rem;
}

.section {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
}

.section h2 {
  color: #2c3e50;
  margin-top: 0;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
}

.job-info h3 {
  color: #2c3e50;
  margin-top: 0;
  margin-bottom: 1rem;
}

.job-info p, .applicant-info p {
  margin: 0.5rem 0;
  display: flex;
  align-items: flex-start;
}

.label {
  font-weight: 500;
  margin-right: 0.5rem;
  min-width: 80px;
}

.status-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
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

.status-update-time {
  font-size: 0.8rem;
  color: #6c757d;
  margin: 0;
}

.resume-content {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 1rem;
  white-space: pre-wrap;
  font-size: 0.9rem;
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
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

.btn-danger:hover:not(:disabled) {
  background-color: #c0392b;
}

.btn-danger:disabled {
  background-color: #f1948a;
  cursor: not-allowed;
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

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style>