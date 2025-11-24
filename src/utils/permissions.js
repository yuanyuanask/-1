/**
 * 权限管理工具
 * 提供基于角色的访问控制功能
 */

// 定义权限常量
export const PERMISSIONS = {
  // 职位管理权限
  VIEW_JOBS: 'view_jobs',
  CREATE_JOB: 'create_job',
  UPDATE_JOB: 'update_job',
  DELETE_JOB: 'delete_job',
  
  // 申请管理权限
  VIEW_APPLICATIONS: 'view_applications',
  CREATE_APPLICATION: 'create_application',
  UPDATE_APPLICATION: 'update_application',
  DELETE_APPLICATION: 'delete_application',
  
  // 用户管理权限
  VIEW_USERS: 'view_users',
  UPDATE_USER: 'update_user',
  DELETE_USER: 'delete_user',
  
  // 系统管理权限
  VIEW_ADMIN_PANEL: 'view_admin_panel',
  MANAGE_SYSTEM: 'manage_system'
};

// 定义角色权限映射
export const ROLE_PERMISSIONS = {
  admin: [
    PERMISSIONS.VIEW_JOBS,
    PERMISSIONS.CREATE_JOB,
    PERMISSIONS.UPDATE_JOB,
    PERMISSIONS.DELETE_JOB,
    PERMISSIONS.VIEW_APPLICATIONS,
    PERMISSIONS.CREATE_APPLICATION,
    PERMISSIONS.UPDATE_APPLICATION,
    PERMISSIONS.DELETE_APPLICATION,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.UPDATE_USER,
    PERMISSIONS.DELETE_USER,
    PERMISSIONS.VIEW_ADMIN_PANEL,
    PERMISSIONS.MANAGE_SYSTEM
  ],
  employer: [
    PERMISSIONS.VIEW_JOBS,
    PERMISSIONS.CREATE_JOB,
    PERMISSIONS.UPDATE_JOB,
    PERMISSIONS.DELETE_JOB,
    PERMISSIONS.VIEW_APPLICATIONS,
    PERMISSIONS.UPDATE_APPLICATION
  ],
  candidate: [
    PERMISSIONS.VIEW_JOBS,
    PERMISSIONS.CREATE_APPLICATION,
    PERMISSIONS.UPDATE_APPLICATION,
    PERMISSIONS.DELETE_APPLICATION
  ]
};

/**
 * 权限管理类
 */
export class PermissionManager {
  /**
   * 检查用户是否有指定权限
   * @param {Object} user - 用户对象
   * @param {string} permission - 权限常量
   * @returns {boolean} 是否有权限
   */
  static hasPermission(user, permission) {
    if (!user || !user.role) {
      return false;
    }
    
    const userPermissions = ROLE_PERMISSIONS[user.role] || [];
    return userPermissions.includes(permission);
  }
  
  /**
   * 检查用户是否有任一权限
   * @param {Object} user - 用户对象
   * @param {Array} permissions - 权限数组
   * @returns {boolean} 是否有任一权限
   */
  static hasAnyPermission(user, permissions) {
    if (!user || !user.role || !Array.isArray(permissions)) {
      return false;
    }
    
    return permissions.some(permission => this.hasPermission(user, permission));
  }
  
  /**
   * 检查用户是否有所有权限
   * @param {Object} user - 用户对象
   * @param {Array} permissions - 权限数组
   * @returns {boolean} 是否有所有权限
   */
  static hasAllPermissions(user, permissions) {
    if (!user || !user.role || !Array.isArray(permissions)) {
      return false;
    }
    
    return permissions.every(permission => this.hasPermission(user, permission));
  }
  
  /**
   * 获取用户的所有权限
   * @param {Object} user - 用户对象
   * @returns {Array} 用户权限数组
   */
  static getUserPermissions(user) {
    if (!user || !user.role) {
      return [];
    }
    
    return ROLE_PERMISSIONS[user.role] || [];
  }
  
  /**
   * 检查用户是否有指定角色
   * @param {Object} user - 用户对象
   * @param {string|Array} roles - 角色或角色数组
   * @returns {boolean} 是否有指定角色
   */
  static hasRole(user, roles) {
    if (!user || !user.role) {
      return false;
    }
    
    if (typeof roles === 'string') {
      return user.role === roles;
    }
    
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    
    return false;
  }
  
  /**
   * 检查用户是否可以访问指定资源
   * @param {Object} user - 用户对象
   * @param {string} resource - 资源类型
   * @param {string} action - 操作类型
   * @returns {boolean} 是否可以访问
   */
  static canAccess(user, resource, action) {
    const permissionMap = {
      job: {
        view: PERMISSIONS.VIEW_JOBS,
        create: PERMISSIONS.CREATE_JOB,
        update: PERMISSIONS.UPDATE_JOB,
        delete: PERMISSIONS.DELETE_JOB
      },
      application: {
        view: PERMISSIONS.VIEW_APPLICATIONS,
        create: PERMISSIONS.CREATE_APPLICATION,
        update: PERMISSIONS.UPDATE_APPLICATION,
        delete: PERMISSIONS.DELETE_APPLICATION
      },
      user: {
        view: PERMISSIONS.VIEW_USERS,
        update: PERMISSIONS.UPDATE_USER,
        delete: PERMISSIONS.DELETE_USER
      },
      admin: {
        view: PERMISSIONS.VIEW_ADMIN_PANEL,
        manage: PERMISSIONS.MANAGE_SYSTEM
      }
    };
    
    const resourcePermissions = permissionMap[resource];
    if (!resourcePermissions) {
      return false;
    }
    
    const permission = resourcePermissions[action];
    if (!permission) {
      return false;
    }
    
    return this.hasPermission(user, permission);
  }
}

/**
 * Vue指令：v-permission
 * 用于根据权限控制元素的显示/隐藏
 */
export const permissionDirective = {
  mounted(el, binding) {
    const { value } = binding;
    const userStore = useUserStore();
    const user = userStore.user;
    
    if (!value) {
      return;
    }
    
    let hasPermission = false;
    
    if (typeof value === 'string') {
      // 单个权限
      hasPermission = PermissionManager.hasPermission(user, value);
    } else if (Array.isArray(value)) {
      // 权限数组，任一权限满足即可
      hasPermission = PermissionManager.hasAnyPermission(user, value);
    } else if (typeof value === 'object') {
      // 对象形式，可以指定权限和角色
      if (value.permissions) {
        hasPermission = PermissionManager.hasAnyPermission(user, value.permissions);
      }
      if (value.roles && !hasPermission) {
        hasPermission = PermissionManager.hasRole(user, value.roles);
      }
    }
    
    if (!hasPermission) {
      el.style.display = 'none';
    }
  },
  updated(el, binding) {
    // 当用户状态更新时重新检查权限
    this.mounted(el, binding);
  }
};