import { computed } from 'vue';
import { useUserStore } from '../stores/user';
import { PermissionManager, PERMISSIONS } from '../utils/permissions';

/**
 * 权限组合式函数
 * 提供便捷的权限检查方法
 */
export function usePermissions() {
  const userStore = useUserStore();
  const user = computed(() => userStore.user);
  
  /**
   * 检查当前用户是否有指定权限
   * @param {string|Array} permission - 权限或权限数组
   * @returns {boolean} 是否有权限
   */
  const hasPermission = (permission) => {
    if (!user.value) return false;
    
    if (Array.isArray(permission)) {
      return PermissionManager.hasAnyPermission(user.value, permission);
    }
    
    return PermissionManager.hasPermission(user.value, permission);
  };
  
  /**
   * 检查当前用户是否有指定角色
   * @param {string|Array} role - 角色或角色数组
   * @returns {boolean} 是否有指定角色
   */
  const hasRole = (role) => {
    if (!user.value) return false;
    return PermissionManager.hasRole(user.value, role);
  };
  
  /**
   * 检查当前用户是否可以访问指定资源
   * @param {string} resource - 资源类型
   * @param {string} action - 操作类型
   * @returns {boolean} 是否可以访问
   */
  const canAccess = (resource, action) => {
    if (!user.value) return false;
    return PermissionManager.canAccess(user.value, resource, action);
  };
  
  /**
   * 获取当前用户的所有权限
   * @returns {Array} 用户权限数组
   */
  const getUserPermissions = () => {
    if (!user.value) return [];
    return PermissionManager.getUserPermissions(user.value);
  };
  
  // 常用权限检查的快捷方法
  const canViewJobs = computed(() => hasPermission(PERMISSIONS.VIEW_JOBS));
  const canCreateJob = computed(() => hasPermission(PERMISSIONS.CREATE_JOB));
  const canUpdateJob = computed(() => hasPermission(PERMISSIONS.UPDATE_JOB));
  const canDeleteJob = computed(() => hasPermission(PERMISSIONS.DELETE_JOB));
  
  const canViewApplications = computed(() => hasPermission(PERMISSIONS.VIEW_APPLICATIONS));
  const canCreateApplication = computed(() => hasPermission(PERMISSIONS.CREATE_APPLICATION));
  const canUpdateApplication = computed(() => hasPermission(PERMISSIONS.UPDATE_APPLICATION));
  const canDeleteApplication = computed(() => hasPermission(PERMISSIONS.DELETE_APPLICATION));
  
  // 申请管理相关权限
  const canManageApplications = computed(() => hasPermission(PERMISSIONS.UPDATE_APPLICATION));
  const canWithdrawOwnApplication = computed(() => hasRole('candidate'));
  
  // 职位管理相关权限
  const canCreateJobs = computed(() => hasPermission(PERMISSIONS.CREATE_JOB));
  const canManageJobs = computed(() => hasPermission(PERMISSIONS.UPDATE_JOB));
  
  const canViewUsers = computed(() => hasPermission(PERMISSIONS.VIEW_USERS));
  const canUpdateUser = computed(() => hasPermission(PERMISSIONS.UPDATE_USER));
  const canDeleteUser = computed(() => hasPermission(PERMISSIONS.DELETE_USER));
  
  const canViewAdminPanel = computed(() => hasPermission(PERMISSIONS.VIEW_ADMIN_PANEL));
  const canManageSystem = computed(() => hasPermission(PERMISSIONS.MANAGE_SYSTEM));
  
  return {
    user,
    hasPermission,
    hasRole,
    canAccess,
    getUserPermissions,
    // 快捷方法
    canViewJobs,
    canCreateJob,
    canUpdateJob,
    canDeleteJob,
    canCreateJobs,
    canManageJobs,
    canViewApplications,
    canCreateApplication,
    canUpdateApplication,
    canDeleteApplication,
    canManageApplications,
    canWithdrawOwnApplication,
    canViewUsers,
    canUpdateUser,
    canDeleteUser,
    canViewAdminPanel,
    canManageSystem
  };
}