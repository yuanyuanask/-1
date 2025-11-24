<template>
  <div class="profile">
    <div class="container">
      <header class="page-header">
        <h1>个人资料</h1>
        <p>查看和编辑您的个人信息</p>
        <button @click="goBack" class="btn btn-outline">
          返回
        </button>
      </header>

      <div v-if="loading" class="loading">
        加载中...
      </div>

      <div v-else class="profile-container">
        <div class="profile-card">
          <div class="profile-header">
            <div class="avatar">
              <img v-if="userStore.user.avatar" :src="userStore.user.avatar" alt="用户头像" />
              <div v-else class="avatar-placeholder">
                {{ getInitials(userStore.user.name) }}
              </div>
            </div>
            <div class="profile-info">
              <h2>{{ userStore.user.name }}</h2>
              <p>{{ getRoleText(userStore.user.role) }}</p>
              <p>注册于: {{ formatDate(userStore.user.createdAt) }}</p>
            </div>
          </div>

          <div class="profile-form">
            <form @submit.prevent="updateProfile">
              <div class="form-group">
                <label for="name">姓名</label>
                <input 
                  type="text" 
                  id="name" 
                  v-model="profileForm.name" 
                  required 
                />
              </div>

              <div class="form-group">
                <label for="email">邮箱</label>
                <input 
                  type="email" 
                  id="email" 
                  v-model="profileForm.email" 
                  required 
                />
              </div>

              <div class="form-group">
                <label for="phone">电话</label>
                <input 
                  type="tel" 
                  id="phone" 
                  v-model="profileForm.phone" 
                />
              </div>

              <div v-if="userStore.user.role === 'employer'" class="form-group">
                <label for="companyName">公司名称</label>
                <input 
                  type="text" 
                  id="companyName" 
                  v-model="profileForm.companyName" 
                  required 
                />
              </div>

              <div v-if="userStore.user.role === 'employer'" class="form-group">
                <label for="companyDescription">公司描述</label>
                <textarea 
                  id="companyDescription" 
                  v-model="profileForm.companyDescription" 
                  rows="4"
                ></textarea>
              </div>

              <div v-if="userStore.user.role === 'candidate'" class="form-group">
                <label for="bio">个人简介</label>
                <textarea 
                  id="bio" 
                  v-model="profileForm.bio" 
                  rows="4"
                ></textarea>
              </div>

              <div class="form-actions">
                <button type="submit" class="btn btn-primary" :disabled="isUpdating">
                  {{ isUpdating ? '更新中...' : '保存更改' }}
                </button>
                <button type="button" @click="resetForm" class="btn btn-outline">
                  重置
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="password-card">
          <h3>修改密码</h3>
          <form @submit.prevent="changePassword">
            <div class="form-group">
              <label for="currentPassword">当前密码</label>
              <input 
                type="password" 
                id="currentPassword" 
                v-model="passwordForm.currentPassword" 
                required 
              />
            </div>

            <div class="form-group">
              <label for="newPassword">新密码</label>
              <input 
                type="password" 
                id="newPassword" 
                v-model="passwordForm.newPassword" 
                required 
                minlength="6"
              />
            </div>

            <div class="form-group">
              <label for="confirmPassword">确认新密码</label>
              <input 
                type="password" 
                id="confirmPassword" 
                v-model="passwordForm.confirmPassword" 
                required 
                minlength="6"
              />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" :disabled="isChangingPassword">
                {{ isChangingPassword ? '更新中...' : '修改密码' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';

const router = useRouter();
const userStore = useUserStore();

const loading = ref(true);
const isUpdating = ref(false);
const isChangingPassword = ref(false);

const profileForm = reactive({
  name: '',
  email: '',
  phone: '',
  companyName: '',
  companyDescription: '',
  bio: ''
});

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 获取角色文本
const getRoleText = (role) => {
  const roleMap = {
    'employer': '招聘方',
    'candidate': '应聘方'
  };
  return roleMap[role] || '未知';
};

// 获取姓名首字母
const getInitials = (name) => {
  if (!name) return 'U';
  return name.substring(0, 1).toUpperCase();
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

// 更新个人资料
const updateProfile = async () => {
  isUpdating.value = true;
  
  try {
    // 这里应该调用API更新用户资料
    // 暂时只更新本地store
    userStore.updateUserProfile(profileForm);
    
    alert('个人资料更新成功');
  } catch (error) {
    console.error('更新个人资料失败:', error);
    alert('更新个人资料失败，请重试');
  } finally {
    isUpdating.value = false;
  }
};

// 修改密码
const changePassword = async () => {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    alert('新密码和确认密码不匹配');
    return;
  }
  
  isChangingPassword.value = true;
  
  try {
    // 这里应该调用API修改密码
    // 暂时只显示成功消息
    alert('密码修改成功');
    
    // 清空表单
    passwordForm.currentPassword = '';
    passwordForm.newPassword = '';
    passwordForm.confirmPassword = '';
  } catch (error) {
    console.error('修改密码失败:', error);
    alert('修改密码失败，请重试');
  } finally {
    isChangingPassword.value = false;
  }
};

// 重置表单
const resetForm = () => {
  if (userStore.user) {
    profileForm.name = userStore.user.name || '';
    profileForm.email = userStore.user.email || '';
    profileForm.phone = userStore.user.phone || '';
    profileForm.companyName = userStore.user.companyName || '';
    profileForm.companyDescription = userStore.user.companyDescription || '';
    profileForm.bio = userStore.user.bio || '';
  }
};

// 返回上一页
const goBack = () => {
  router.go(-1);
};

// 初始化表单数据
const initForm = () => {
  if (userStore.user) {
    profileForm.name = userStore.user.name || '';
    profileForm.email = userStore.user.email || '';
    profileForm.phone = userStore.user.phone || '';
    profileForm.companyName = userStore.user.companyName || '';
    profileForm.companyDescription = userStore.user.companyDescription || '';
    profileForm.bio = userStore.user.bio || '';
  }
};

onMounted(() => {
  // 检查用户是否登录
  if (!userStore.user) {
    router.push('/login');
    return;
  }
  
  initForm();
  loading.value = false;
});
</script>

<style scoped>
.profile {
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

.loading {
  text-align: center;
  padding: 3rem 0;
  color: #6c757d;
}

.profile-container {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}

.profile-card, .password-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
}

.profile-header {
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 1.5rem;
  background-color: #e9ecef;
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 2rem;
  font-weight: bold;
  color: #6c757d;
}

.profile-info h2 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.profile-info p {
  margin: 0.25rem 0;
  color: #6c757d;
}

.profile-form {
  margin-bottom: 2rem;
}

.password-card h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #2c3e50;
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

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  font-size: 1rem;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2980b9;
}

.btn-primary:disabled {
  background-color: #aed6f1;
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

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

@media (max-width: 768px) {
  .profile-container {
    grid-template-columns: 1fr;
  }
  
  .profile-header {
    flex-direction: column;
    text-align: center;
  }
  
  .avatar {
    margin-right: 0;
    margin-bottom: 1rem;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>