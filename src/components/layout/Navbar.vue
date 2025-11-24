<template>
  <nav class="navbar">
    <div class="container">
      <router-link class="navbar-brand" to="/">招聘管理系统</router-link>
      
      <button class="navbar-toggler" type="button" @click="toggleMobileMenu" :aria-expanded="isMobileMenuOpen">
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>
      
      <div class="navbar-collapse" :class="{ 'show': isMobileMenuOpen }" @click.self="closeMobileMenu">
        <ul class="navbar-nav">
          <li class="nav-item">
            <router-link class="nav-link" to="/" @click="closeMobileMenu">首页</router-link>
          </li>
          
          <!-- 求职者菜单 -->
          <template v-if="userStore.isCandidate">
            <li class="nav-item">
              <router-link class="nav-link" to="/jobs" @click="closeMobileMenu">职位列表</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/applications" @click="closeMobileMenu">我的申请</router-link>
            </li>
          </template>
          
          <!-- 招聘者菜单 -->
          <template v-if="userStore.isEmployer">
            <li class="nav-item">
              <router-link class="nav-link" to="/employer/jobs" @click="closeMobileMenu">职位管理</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/employer/applications" @click="closeMobileMenu">申请管理</router-link>
            </li>
          </template>
          
          <!-- 管理员菜单 -->
          <template v-if="userStore.isAdmin">
            <li class="nav-item">
              <router-link class="nav-link" to="/admin/users" @click="closeMobileMenu">用户管理</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/admin/jobs" @click="closeMobileMenu">职位管理</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/admin/applications" @click="closeMobileMenu">申请管理</router-link>
            </li>
          </template>
        </ul>
        
        <ul class="navbar-nav">
          <template v-if="userStore.isLoggedIn">
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" @click.prevent="toggleDropdown">
                {{ userStore.user?.username }}
              </a>
              <ul class="dropdown-menu" :class="{ 'show': isDropdownOpen }">
                <li><router-link class="dropdown-item" :to="dashboardRoute" @click="closeMobileMenu">个人中心</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#" @click.prevent="handleLogout">退出登录</a></li>
              </ul>
            </li>
          </template>
          <template v-else>
            <li class="nav-item">
              <router-link class="nav-link" to="/login" @click="closeMobileMenu">登录</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/register" @click="closeMobileMenu">注册</router-link>
            </li>
          </template>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { usePermissions } from '@/composables/usePermissions'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const { canViewDashboard } = usePermissions()
const router = useRouter()

// 移动端菜单状态
const isMobileMenuOpen = ref(false)
const isDropdownOpen = ref(false)
const windowWidth = ref(window.innerWidth)

// 根据用户角色计算仪表板路由
const dashboardRoute = computed(() => {
  if (userStore.isAdmin) return { name: 'adminDashboard' }
  if (userStore.isEmployer) return { name: 'employerDashboard' }
  if (userStore.isCandidate) return { name: 'candidateDashboard' }
  return { name: 'home' }
})

// 切换移动端菜单
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
  // 在移动端关闭下拉菜单
  if (windowWidth.value <= 768) {
    isDropdownOpen.value = false
  }
}

// 关闭移动端菜单
const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

// 切换下拉菜单
const toggleDropdown = (event) => {
  event.preventDefault()
  isDropdownOpen.value = !isDropdownOpen.value
}

// 处理退出登录
const handleLogout = () => {
  userStore.logout()
  closeMobileMenu()
  router.push('/login')
}

// 监听窗口大小变化
const handleResize = () => {
  windowWidth.value = window.innerWidth
  // 在桌面端关闭移动菜单
  if (windowWidth.value > 768) {
    isMobileMenuOpen.value = false
  }
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  const dropdown = document.getElementById('navbarDropdown')
  if (dropdown && !dropdown.contains(event.target) && !event.target.closest('.dropdown-menu')) {
    isDropdownOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* 导航栏基础样式 */
.navbar {
  background-color: #3498db;
  color: white;
  padding: 0;
  position: relative;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  width: 100%;
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
}

.navbar-brand {
  font-weight: bold;
  color: white;
  font-size: 1.5rem;
  text-decoration: none;
  transition: color 0.3s ease;
}

.navbar-brand:hover {
  color: #f8f9fa;
}

/* 导航菜单 */
.navbar-collapse {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.navbar-nav {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  margin: 0 10px;
}

.nav-link {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  padding: 10px 15px;
  border-radius: 4px;
  transition: all 0.3s ease;
  font-weight: 500;
  display: block;
}

.nav-link:hover, .nav-link.router-link-active {
  color: white;
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  font-weight: 700;
}

/* 下拉菜单 */
.dropdown {
  position: relative;
}

.dropdown-toggle {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.dropdown-toggle::after {
  content: "";
  display: inline-block;
  margin-left: 0.255em;
  vertical-align: 0.255em;
  border-top: 0.3em solid;
  border-right: 0.3em solid transparent;
  border-bottom: 0;
  border-left: 0.3em solid transparent;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  min-width: 160px;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
}

.dropdown-menu.show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: block;
  padding: 8px 16px;
  color: #333;
  text-decoration: none;
  transition: background-color 0.3s ease;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
  color: #3498db;
}

.dropdown-divider {
  height: 0;
  margin: 8px 0;
  overflow: hidden;
  border-top: 1px solid #e9ecef;
}

/* 汉堡菜单按钮 */
.navbar-toggler {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.navbar-toggler:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.hamburger-line {
  display: block;
  width: 24px;
  height: 3px;
  background-color: white;
  margin: 5px 0;
  transition: all 0.3s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-toggler {
    display: block;
  }
  
  .navbar-collapse {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: #3498db;
    flex-direction: column;
    padding: 0;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
  
  .navbar-collapse.show {
    max-height: 500px;
    padding: 20px 0;
  }
  
  .navbar-nav {
    flex-direction: column;
    width: 100%;
    padding: 0 20px;
  }
  
  .navbar-nav:first-child {
    margin-bottom: 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 20px;
  }
  
  .nav-item {
    margin: 5px 0;
  }
  
  .nav-link {
    padding: 12px 15px;
    border-radius: 4px;
  }
  
  .dropdown-menu {
    position: static;
    opacity: 1;
    visibility: visible;
    transform: none;
    box-shadow: none;
    background-color: rgba(255, 255, 255, 0.1);
    margin-top: 10px;
    border-radius: 4px;
  }
  
  .dropdown-item {
    color: rgba(255, 255, 255, 0.85);
  }
  
  .dropdown-item:hover {
    background-color: rgba(255, 255, 255, 0.1);
    color: white;
  }
  
  .dropdown-divider {
    border-top-color: rgba(255, 255, 255, 0.1);
  }
  
  /* 汉堡菜单动画 */
  .navbar-toggler[aria-expanded="true"] .hamburger-line:nth-child(1) {
    transform: rotate(45deg) translate(5px, 5px);
  }
  
  .navbar-toggler[aria-expanded="true"] .hamburger-line:nth-child(2) {
    opacity: 0;
  }
  
  .navbar-toggler[aria-expanded="true"] .hamburger-line:nth-child(3) {
    transform: rotate(-45deg) translate(7px, -6px);
  }
}

@media (max-width: 480px) {
  .navbar .container {
    padding: 0 15px;
  }
  
  .navbar-brand {
    font-size: 1.3rem;
  }
  
  .navbar-collapse {
    padding: 15px 0;
  }
  
  .navbar-nav {
    padding: 0 15px;
  }
  
  .nav-link {
    padding: 10px 12px;
    font-size: 0.9rem;
  }
}
</style>