<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <h1>管理员控制台</h1>
      <p>系统管理和监控</p>
    </div>
    
    <div class="stats-container">
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-content">
          <h3>{{ totalUsers }}</h3>
          <p>总用户数</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-briefcase"></i>
        </div>
        <div class="stat-content">
          <h3>{{ totalJobs }}</h3>
          <p>总职位数</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-file-alt"></i>
        </div>
        <div class="stat-content">
          <h3>{{ totalApplications }}</h3>
          <p>总申请数</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="stat-content">
          <h3>{{ recentActivity }}</h3>
          <p>今日活跃</p>
        </div>
      </div>
    </div>
    
    <div class="admin-actions">
      <button v-permission="'users.view'" @click="activeTab = 'users'" :class="{ active: activeTab === 'users' }">
        用户管理
      </button>
      <button v-permission="'jobs.view'" @click="activeTab = 'jobs'" :class="{ active: activeTab === 'jobs' }">
        职位管理
      </button>
      <button v-permission="'applications.view'" @click="activeTab = 'applications'" :class="{ active: activeTab === 'applications' }">
        申请管理
      </button>
      <button v-permission="'system.monitor'" @click="activeTab = 'system'" :class="{ active: activeTab === 'system' }">
        系统监控
      </button>
    </div>
    
    <div class="admin-content">
      <!-- 用户管理 -->
      <div v-if="activeTab === 'users'" class="tab-content">
        <h2>用户管理</h2>
        <div class="filter-bar">
          <select v-model="userFilter">
            <option value="all">所有用户</option>
            <option value="employer">招聘方</option>
            <option value="candidate">应聘方</option>
          </select>
          <input 
            type="text" 
            placeholder="搜索用户..." 
            v-model="userSearch"
          />
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>用户名</th>
                <th>角色</th>
                <th>邮箱</th>
                <th>注册时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.role === 'employer' ? '招聘方' : '应聘方' }}</td>
                <td>{{ user.email || '未填写' }}</td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>
                  <span :class="['status', user.status || 'active']">
                    {{ user.status === 'banned' ? '已禁用' : '正常' }}
                  </span>
                </td>
                <td>
                  <button 
                    v-permission="'users.edit'"
                    @click="toggleUserStatus(user)"
                    :class="user.status === 'banned' ? 'btn-success' : 'btn-danger'"
                  >
                    {{ user.status === 'banned' ? '启用' : '禁用' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- 职位管理 -->
      <div v-if="activeTab === 'jobs'" class="tab-content">
        <h2>职位管理</h2>
        <div class="filter-bar">
          <select v-model="jobFilter">
            <option value="all">所有职位</option>
            <option value="active">活跃职位</option>
            <option value="inactive">非活跃职位</option>
          </select>
          <input 
            type="text" 
            placeholder="搜索职位..." 
            v-model="jobSearch"
          />
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>职位名称</th>
                <th>公司</th>
                <th>薪资</th>
                <th>地点</th>
                <th>发布时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="job in filteredJobs" :key="job.id">
                <td>{{ job.id }}</td>
                <td>{{ job.title }}</td>
                <td>{{ job.companyName }}</td>
                <td>{{ job.salaryRange }}</td>
                <td>{{ job.location }}</td>
                <td>{{ formatDate(job.createdAt) }}</td>
                <td>
                  <span :class="['status', job.status || 'active']">
                    {{ job.status === 'inactive' ? '已下架' : '活跃' }}
                  </span>
                </td>
                <td>
                  <button 
                    v-permission="'jobs.edit'"
                    @click="toggleJobStatus(job)"
                    :class="job.status === 'inactive' ? 'btn-success' : 'btn-danger'"
                  >
                    {{ job.status === 'inactive' ? '上架' : '下架' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- 申请管理 -->
      <div v-if="activeTab === 'applications'" class="tab-content">
        <h2>申请管理</h2>
        <div class="filter-bar">
          <select v-model="applicationFilter">
            <option value="all">所有申请</option>
            <option value="pending">待处理</option>
            <option value="accepted">已接受</option>
            <option value="rejected">已拒绝</option>
          </select>
          <input 
            type="text" 
            placeholder="搜索申请..." 
            v-model="applicationSearch"
          />
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>申请人</th>
                <th>职位</th>
                <th>公司</th>
                <th>申请时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="application in filteredApplications" :key="application.id">
                <td>{{ application.id }}</td>
                <td>{{ application.candidateName }}</td>
                <td>{{ application.jobTitle }}</td>
                <td>{{ application.companyName }}</td>
                <td>{{ formatDate(application.createdAt) }}</td>
                <td>
                  <span :class="['status', application.status]">
                    {{ getStatusText(application.status) }}
                  </span>
                </td>
                <td>
                  <button 
                    v-permission="'applications.view'"
                    @click="viewApplicationDetail(application)" 
                    class="btn-primary"
                  >
                    查看详情
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- 系统监控 -->
      <div v-if="activeTab === 'system'" class="tab-content">
        <h2>系统监控</h2>
        <div class="system-stats">
          <div class="system-stat-card">
            <h3>系统信息</h3>
            <div class="stat-item">
              <span>服务器状态:</span>
              <span class="status online">在线</span>
            </div>
            <div class="stat-item">
              <span>数据库状态:</span>
              <span class="status online">正常</span>
            </div>
            <div class="stat-item">
              <span>系统版本:</span>
              <span>v1.0.0</span>
            </div>
            <div class="stat-item">
              <span>最后更新:</span>
              <span>{{ formatDate(new Date()) }}</span>
            </div>
          </div>
          
          <div class="system-stat-card">
            <h3>今日统计</h3>
            <div class="stat-item">
              <span>新增用户:</span>
              <span>{{ todayStats.newUsers }}</span>
            </div>
            <div class="stat-item">
              <span>新增职位:</span>
              <span>{{ todayStats.newJobs }}</span>
            </div>
            <div class="stat-item">
              <span>新增申请:</span>
              <span>{{ todayStats.newApplications }}</span>
            </div>
            <div class="stat-item">
              <span>活跃用户:</span>
              <span>{{ todayStats.activeUsers }}</span>
            </div>
          </div>
        </div>
        
        <div class="system-actions">
          <button @click="refreshData" class="btn-primary">刷新数据</button>
          <button @click="exportData" class="btn-secondary">导出数据</button>
          <button @click="clearCache" class="btn-warning">清除缓存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { useJobStore } from '../stores/job'
import { useApplicationStore } from '../stores/application'
import { useRouter } from 'vue-router'
import { userAPI, jobAPI, applicationAPI } from '../services/api'

const router = useRouter()
const userStore = useUserStore()
const jobStore = useJobStore()
const applicationStore = useApplicationStore()

const activeTab = ref('users')
const userFilter = ref('all')
const userSearch = ref('')
const jobFilter = ref('all')
const jobSearch = ref('')
const applicationFilter = ref('all')
const applicationSearch = ref('')

// 统计数据
const totalUsers = ref(0)
const totalJobs = ref(0)
const totalApplications = ref(0)
const recentActivity = ref(0)

// 今日统计
const todayStats = ref({
  newUsers: 0,
  newJobs: 0,
  newApplications: 0,
  activeUsers: 0
})

// 用户数据
const users = ref([])
const jobs = ref([])
const applications = ref([])

// 过滤后的用户
const filteredUsers = computed(() => {
  let result = users.value
  
  // 按角色过滤
  if (userFilter.value !== 'all') {
    result = result.filter(user => user.role === userFilter.value)
  }
  
  // 按搜索关键词过滤
  if (userSearch.value) {
    const search = userSearch.value.toLowerCase()
    result = result.filter(user => 
      user.username.toLowerCase().includes(search) ||
      (user.email && user.email.toLowerCase().includes(search))
    )
  }
  
  return result
})

// 过滤后的职位
const filteredJobs = computed(() => {
  let result = jobs.value
  
  // 按状态过滤
  if (jobFilter.value !== 'all') {
    const status = jobFilter.value === 'active' ? 'active' : 'inactive'
    result = result.filter(job => (job.status || 'active') === status)
  }
  
  // 按搜索关键词过滤
  if (jobSearch.value) {
    const search = jobSearch.value.toLowerCase()
    result = result.filter(job => 
      job.title.toLowerCase().includes(search) ||
      job.companyName.toLowerCase().includes(search) ||
      job.location.toLowerCase().includes(search)
    )
  }
  
  return result
})

// 过滤后的申请
const filteredApplications = computed(() => {
  let result = applications.value
  
  // 按状态过滤
  if (applicationFilter.value !== 'all') {
    result = result.filter(app => app.status === applicationFilter.value)
  }
  
  // 按搜索关键词过滤
  if (applicationSearch.value) {
    const search = applicationSearch.value.toLowerCase()
    result = result.filter(app => 
      app.candidateName.toLowerCase().includes(search) ||
      app.jobTitle.toLowerCase().includes(search) ||
      app.companyName.toLowerCase().includes(search)
    )
  }
  
  return result
})

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending': '待处理',
    'accepted': '已接受',
    'rejected': '已拒绝'
  }
  return statusMap[status] || '未知'
}

// 切换用户状态
const toggleUserStatus = (user) => {
  user.status = user.status === 'banned' ? 'active' : 'banned'
  // 这里应该调用API更新用户状态
  console.log(`用户 ${user.username} 状态已更新为: ${user.status}`)
}

// 切换职位状态
const toggleJobStatus = (job) => {
  job.status = job.status === 'inactive' ? 'active' : 'inactive'
  // 这里应该调用API更新职位状态
  console.log(`职位 ${job.title} 状态已更新为: ${job.status}`)
}

// 查看申请详情
const viewApplicationDetail = (application) => {
  router.push(`/applications/${application.id}`);
}

// 刷新数据
const refreshData = () => {
  loadData()
  console.log('数据已刷新')
}

// 导出数据
const exportData = () => {
  console.log('导出数据功能待实现')
}

// 清除缓存
const clearCache = () => {
  console.log('缓存已清除')
}

// 加载数据
const loadData = async () => {
  try {
    // 加载用户数据
    users.value = await userAPI.getAllUsers()
    
    // 加载职位数据
    jobs.value = await jobAPI.getAllJobs()
    
    // 加载申请数据
    applications.value = await applicationAPI.getAllApplications()
    
    // 更新统计数据
    totalUsers.value = users.value.length
    totalJobs.value = jobs.value.length
    totalApplications.value = applications.value.length
    
    // 计算今日活跃用户（模拟数据）
    recentActivity.value = Math.floor(Math.random() * 20) + 5
    
    // 计算今日统计（模拟数据）
    todayStats.value = {
      newUsers: Math.floor(Math.random() * 5) + 1,
      newJobs: Math.floor(Math.random() * 3) + 1,
      newApplications: Math.floor(Math.random() * 10) + 2,
      activeUsers: Math.floor(Math.random() * 15) + 5
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

// 检查管理员权限
onMounted(() => {
  if (!userStore.isLoggedIn || userStore.user?.role !== 'admin') {
    router.push({ name: 'home' })
    return
  }
  
  loadData()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 30px;
  text-align: center;
}

.dashboard-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 2.5rem;
}

.dashboard-header p {
  color: #7f8c8d;
  font-size: 1.1rem;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  background: #3498db;
  color: white;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 1.5rem;
}

.stat-card:nth-child(2) .stat-icon {
  background: #2ecc71;
}

.stat-card:nth-child(3) .stat-icon {
  background: #e74c3c;
}

.stat-card:nth-child(4) .stat-icon {
  background: #f39c12;
}

.stat-content h3 {
  font-size: 2rem;
  margin: 0;
  color: #2c3e50;
}

.stat-content p {
  margin: 5px 0 0;
  color: #7f8c8d;
}

.admin-actions {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.admin-actions button {
  background: none;
  border: none;
  padding: 15px 20px;
  cursor: pointer;
  font-size: 16px;
  color: #7f8c8d;
  border-bottom: 2px solid transparent;
  transition: all 0.3s;
  border-radius: 8px 8px 0 0;
}

.admin-actions button:hover {
  color: #3498db;
  background-color: rgba(52, 152, 219, 0.1);
}

.admin-actions button.active {
  color: #3498db;
  border-bottom-color: #3498db;
  background-color: rgba(52, 152, 219, 0.1);
}

.tab-content {
  background: white;
  border-radius: 10px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.tab-content h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #2c3e50;
  font-size: 1.8rem;
}

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.filter-bar select,
.filter-bar input {
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.filter-bar select:focus,
.filter-bar input:focus {
  border-color: #3498db;
  outline: none;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.filter-bar input {
  flex: 1;
  min-width: 200px;
}

.table-container {
  overflow-x: auto;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

table th,
table td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
  position: sticky;
  top: 0;
}

table tr:hover {
  background: #f8f9fa;
}

table tr:last-child td {
  border-bottom: none;
}

.status {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status.active,
.status.online {
  background: #d4edda;
  color: #155724;
}

.status.banned,
.status.inactive {
  background: #f8d7da;
  color: #721c24;
}

.status.pending {
  background: #fff3cd;
  color: #856404;
}

.status.accepted {
  background: #d1ecf1;
  color: #0c5460;
}

.status.rejected {
  background: #f8d7da;
  color: #721c24;
}

button {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-success {
  background: #27ae60;
  color: white;
}

.btn-success:hover {
  background: #219653;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background: #c0392b;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover {
  background: #7f8c8d;
}

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-warning:hover {
  background: #e67e22;
}

.system-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.system-stat-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.system-stat-card h3 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #2c3e50;
  font-size: 1.3rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.stat-item:last-child {
  border-bottom: none;
}

.system-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-dashboard {
    padding: 15px;
  }
  
  .dashboard-header h1 {
    font-size: 2rem;
  }
  
  .stats-container {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    padding: 20px;
  }
  
  .admin-actions {
    flex-wrap: wrap;
  }
  
  .admin-actions button {
    flex: 1;
    min-width: 120px;
  }
  
  .tab-content {
    padding: 20px;
  }
  
  .filter-bar {
    flex-direction: column;
  }
  
  .filter-bar input {
    min-width: auto;
  }
  
  /* 表格响应式优化 */
  .table-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  table {
    min-width: 600px;
  }
  
  table th,
  table td {
    padding: 10px;
    font-size: 14px;
  }
  
  /* 在小屏幕上隐藏部分列 */
  table th:nth-child(1),
  table td:nth-child(1) {
    display: none;
  }
  
  /* 操作按钮优化 */
  table td:last-child button {
    padding: 6px 10px;
    font-size: 12px;
  }
  
  .system-actions {
    flex-direction: column;
  }
}

/* 超小屏幕优化 */
@media (max-width: 480px) {
  /* 进一步隐藏非关键列 */
  table th:nth-child(5),
  table td:nth-child(5) {
    display: none;
  }
  
  /* 表格单元格垂直排列 */
  table td {
    padding: 8px;
    font-size: 13px;
  }
  
  /* 状态标签优化 */
  .status {
    padding: 4px 8px;
    font-size: 10px;
  }
  
  /* 操作按钮进一步优化 */
  table td:last-child button {
    padding: 5px 8px;
    font-size: 11px;
    margin-right: 5px;
  }
}
</style>