import { defineStore } from 'pinia';
import { applicationAPI } from '../services/api';
import { validationSchemas, FormValidator } from '../utils/validation';
import { ErrorHandler } from '../utils/errorHandler';

export const useApplicationStore = defineStore('application', {
  state: () => ({
    applications: [],
    currentApplication: null,
    loading: false,
    error: null,
  }),

  actions: {
    // 获取所有申请
    async fetchApplications() {
      this.loading = true;
      this.error = null;
      
      try {
        this.applications = await applicationAPI.getApplications();
        return { success: true };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 获取单个申请
    async fetchApplication(applicationId) {
      this.loading = true;
      this.error = null;
      
      try {
        this.currentApplication = await applicationAPI.getApplication(applicationId);
        return { success: true };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 提交申请
    async createApplication(applicationData) {
      this.loading = true;
      this.error = null;
      
      try {
        // 验证输入数据
        const validator = new FormValidator(validationSchemas.applyJob);
        const isValid = validator.validateForm(applicationData);
        
        if (!isValid) {
          const errors = validator.getErrors();
          const errorInfo = ErrorHandler.handleValidationError(errors);
          this.error = errorInfo.message;
          return { success: false, error: errorInfo.message, errors };
        }
        
        const newApplication = await applicationAPI.createApplication(applicationData);
        this.applications.push(newApplication);
        
        return { success: true, application: newApplication };
      } catch (error) {
        // 使用错误处理工具处理API错误
        const errorInfo = ErrorHandler.handleApiError(error, '提交申请失败');
        this.error = errorInfo.message;
        return { success: false, error: errorInfo.message, type: errorInfo.type };
      } finally {
        this.loading = false;
      }
    },

    // 更新申请状态
    async updateApplicationStatus(applicationId, status) {
      this.loading = true;
      this.error = null;
      
      try {
        const updatedApplication = await applicationAPI.updateApplication(applicationId, status);
        
        // 更新申请列表中的申请
        const index = this.applications.findIndex(app => app.id === applicationId);
        if (index !== -1) {
          this.applications[index] = updatedApplication;
        }
        
        // 如果是当前申请，也更新当前申请
        if (this.currentApplication && this.currentApplication.id === applicationId) {
          this.currentApplication = updatedApplication;
        }
        
        return { success: true, application: updatedApplication };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 获取用户的申请
    getUserApplications(userId) {
      return this.applications.filter(app => app.userId === userId);
    },

    // 获取职位的申请
    getJobApplications(jobId) {
      return this.applications.filter(app => app.jobId === jobId);
    },

    // 删除申请（撤回申请）
    async deleteApplication(applicationId) {
      this.loading = true;
      this.error = null;
      
      try {
        await applicationAPI.deleteApplication(applicationId);
        
        // 从申请列表中移除申请
        const index = this.applications.findIndex(app => app.id === applicationId);
        if (index !== -1) {
          this.applications.splice(index, 1);
        }
        
        // 如果是当前申请，清空当前申请
        if (this.currentApplication && this.currentApplication.id === applicationId) {
          this.currentApplication = null;
        }
        
        return { success: true };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 清空当前申请
    clearCurrentApplication() {
      this.currentApplication = null;
    },
  },
});