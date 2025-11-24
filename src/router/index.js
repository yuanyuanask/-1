import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import { PermissionManager } from '../utils/permissions'

// 懒加载页面组件
const Home = () => import('../views/Home.vue')
const Login = () => import('../views/Login.vue')
const Register = () => import('../views/Register.vue')
const JobList = () => import('../views/JobList.vue')
const JobDetail = () => import('../views/JobDetail.vue')
const ApplyJob = () => import('../views/ApplyJob.vue')
const EmployerDashboard = () => import('../views/EmployerDashboard.vue')
const EmployerPostJob = () => import('../views/EmployerPostJob.vue')
const EmployerJobs = () => import('../views/EmployerJobs.vue')
const EmployerApplications = () => import('../views/EmployerApplications.vue')
const CandidateDashboard = () => import('../views/CandidateDashboard.vue')
const MyApplications = () => import('../views/MyApplications.vue')
const ApplicationDetail = () => import('../views/ApplicationDetail.vue')
const AdminDashboard = () => import('../views/AdminDashboard.vue')
const Profile = () => import('../views/Profile.vue')
const NotFound = () => import('../views/NotFound.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/login',
      name: 'login',
      component: Login
    },
    {
      path: '/register',
      name: 'register',
      component: Register
    },
    {
      path: '/jobs',
      name: 'jobList',
      component: JobList
    },
    {
      path: '/jobs/:id',
      name: 'jobDetail',
      component: JobDetail,
      props: true
    },
    {
      path: '/apply/:jobId',
      name: 'applyJob',
      component: ApplyJob,
      props: true,
      meta: { requiresAuth: true, role: 'candidate' }
    },
    {
      path: '/employer/dashboard',
      name: 'employerDashboard',
      component: EmployerDashboard,
      meta: { requiresAuth: true, role: 'employer' }
    },
    {
      path: '/employer/post-job',
      name: 'postJob',
      component: EmployerPostJob,
      meta: { requiresAuth: true, role: 'employer' }
    },
    {
      path: '/employer/jobs',
      name: 'jobManagement',
      component: EmployerJobs,
      meta: { requiresAuth: true, role: 'employer' }
    },
    {
      path: '/employer/applications',
      name: 'applicationManagement',
      component: EmployerApplications,
      meta: { requiresAuth: true, role: 'employer' }
    },
    {
      path: '/candidate/dashboard',
      name: 'candidateDashboard',
      component: CandidateDashboard,
      meta: { requiresAuth: true, role: 'candidate' }
    },
    {
      path: '/candidate/applications',
      name: 'myApplications',
      component: MyApplications,
      meta: { requiresAuth: true, role: 'candidate' }
    },
    {
      path: '/applications/:id',
      name: 'applicationDetail',
      component: ApplicationDetail,
      props: true,
      meta: { requiresAuth: true }
    },
    {
      path: '/admin/dashboard',
      name: 'adminDashboard',
      component: AdminDashboard,
      meta: { requiresAuth: true, role: 'admin' }
    },
    {
      path: '/profile',
      name: 'profile',
      component: Profile,
      meta: { requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: NotFound
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const isLoggedIn = userStore.isLoggedIn
  const user = userStore.user

  // 检查是否需要登录
  if (to.meta.requiresAuth && !isLoggedIn) {
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }

  // 检查角色权限
  if (to.meta.role && user) {
    if (!PermissionManager.hasRole(user, to.meta.role)) {
      // 根据用户角色重定向到相应的仪表板
      if (PermissionManager.hasRole(user, 'admin')) {
        next({ name: 'adminDashboard' })
      } else if (PermissionManager.hasRole(user, 'employer')) {
        next({ name: 'employerDashboard' })
      } else if (PermissionManager.hasRole(user, 'candidate')) {
        next({ name: 'candidateDashboard' })
      } else {
        next({ name: 'home' })
      }
      return
    }
  }

  // 检查特定权限
  if (to.meta.permission && user) {
    if (!PermissionManager.hasPermission(user, to.meta.permission)) {
      // 如果没有权限，重定向到用户仪表板
      if (PermissionManager.hasRole(user, 'admin')) {
        next({ name: 'adminDashboard' })
      } else if (PermissionManager.hasRole(user, 'employer')) {
        next({ name: 'employerDashboard' })
      } else if (PermissionManager.hasRole(user, 'candidate')) {
        next({ name: 'candidateDashboard' })
      } else {
        next({ name: 'home' })
      }
      return
    }
  }

  // 检查资源访问权限
  if (to.meta.resource && to.meta.action && user) {
    if (!PermissionManager.canAccess(user, to.meta.resource, to.meta.action)) {
      // 如果没有权限，重定向到用户仪表板
      if (PermissionManager.hasRole(user, 'admin')) {
        next({ name: 'adminDashboard' })
      } else if (PermissionManager.hasRole(user, 'employer')) {
        next({ name: 'employerDashboard' })
      } else if (PermissionManager.hasRole(user, 'candidate')) {
        next({ name: 'candidateDashboard' })
      } else {
        next({ name: 'home' })
      }
      return
    }
  }

  next()
})

export default router
