import { defineStore } from 'pinia';
import { userAPI } from '../services/api';
import { validationSchemas, FormValidator } from '../utils/validation';
import { ErrorHandler } from '../utils/errorHandler';

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    isLoggedIn: false,
    loading: false,
    error: null,
  }),

  getters: {
    isEmployer: (state) => state.user?.role === 'employer',
    isCandidate: (state) => state.user?.role === 'candidate',
    isAdmin: (state) => state.user?.role === 'admin',
  },

  actions: {
    // 登录
    async login(username, password, role) {
      this.loading = true;
      this.error = null;
      
      try {
        // 验证输入数据
        const validator = new FormValidator(validationSchemas.login);
        const isValid = validator.validateForm({ username, password, role });
        
        if (!isValid) {
          const errors = validator.getErrors();
          const errorInfo = ErrorHandler.handleValidationError(errors);
          this.error = errorInfo.message;
          return { success: false, error: errorInfo.message, errors };
        }
        
        const user = await userAPI.login(username, password);
        
        // 验证用户角色是否匹配
        if (user.role !== role) {
          this.error = '用户角色不匹配';
          return { success: false, error: '用户角色不匹配' };
        }
        
        this.user = user;
        this.isLoggedIn = true;
        
        // 将用户信息保存到localStorage
        localStorage.setItem('user', JSON.stringify(user));
        
        return { success: true };
      } catch (error) {
        // 使用错误处理工具处理API错误
        const errorInfo = ErrorHandler.handleApiError(error, '登录失败');
        this.error = errorInfo.message;
        return { success: false, error: errorInfo.message, type: errorInfo.type };
      } finally {
        this.loading = false;
      }
    },

    // 注册
    async register(userData) {
      this.loading = true;
      this.error = null;
      
      try {
        // 验证输入数据
        const validator = new FormValidator(validationSchemas.register);
        const isValid = validator.validateForm(userData);
        
        if (!isValid) {
          const errors = validator.getErrors();
          const errorInfo = ErrorHandler.handleValidationError(errors);
          this.error = errorInfo.message;
          return { success: false, error: errorInfo.message, errors };
        }
        
        const response = await userAPI.register(userData);
        return { success: true, message: response.message };
      } catch (error) {
        // 使用错误处理工具处理API错误
        const errorInfo = ErrorHandler.handleApiError(error, '注册失败');
        this.error = errorInfo.message;
        return { success: false, error: errorInfo.message, type: errorInfo.type };
      } finally {
        this.loading = false;
      }
    },

    // 登出
    logout() {
      this.user = null;
      this.isLoggedIn = false;
      localStorage.removeItem('user');
    },

    // 检查登录状态
    checkAuthStatus() {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          this.user = JSON.parse(savedUser);
          this.isLoggedIn = true;
        } catch (error) {
          console.error('解析用户数据失败:', error);
          this.logout();
        }
      }
    },

    // 更新用户信息
    async updateUser(userData) {
      if (!this.user) return { success: false, error: '用户未登录' };
      
      this.loading = true;
      this.error = null;
      
      try {
        const updatedUser = await userAPI.updateUser(this.user.id, userData);
        this.user = { ...this.user, ...updatedUser };
        localStorage.setItem('user', JSON.stringify(this.user));
        
        return { success: true };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },
  },
});