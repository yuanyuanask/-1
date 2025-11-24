import { defineStore } from 'pinia';
import { jobAPI } from '../services/api';
import { validationSchemas, FormValidator } from '../utils/validation';
import { ErrorHandler } from '../utils/errorHandler';

export const useJobStore = defineStore('job', {
  state: () => ({
    jobs: [],
    currentJob: null,
    loading: false,
    error: null,
    // 添加筛选状态
    filters: {
      search: '',
      location: '',
      experience: '',
      education: '',
      salaryMin: '',
      salaryMax: '',
      companyName: '',
      sortBy: 'createdAt', // 默认按创建时间排序
      order: 'desc' // 默认降序
    }
  }),

  actions: {
    // 获取所有职位
    async fetchJobs(useFilters = true) {
      this.loading = true;
      this.error = null;
      
      try {
        // 如果使用筛选，则传入筛选参数
        const filters = useFilters ? this.filters : {};
        this.jobs = await jobAPI.getJobs(filters);
        return { success: true };
      } catch (error) {
        // 使用错误处理工具处理API错误
        const errorInfo = ErrorHandler.handleApiError(error, '获取职位列表失败');
        this.error = errorInfo.message;
        return { success: false, error: errorInfo.message, type: errorInfo.type };
      } finally {
        this.loading = false;
      }
    },

    // 获取单个职位
    async fetchJob(jobId) {
      this.loading = true;
      this.error = null;
      
      try {
        this.currentJob = await jobAPI.getJob(jobId);
        return { success: true };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 创建职位
    async createJob(jobData) {
      this.loading = true;
      this.error = null;
      
      try {
        // 验证输入数据
        const validator = new FormValidator(validationSchemas.postJob);
        const isValid = validator.validateForm(jobData);
        
        if (!isValid) {
          const errors = validator.getErrors();
          const errorInfo = ErrorHandler.handleValidationError(errors);
          this.error = errorInfo.message;
          return { success: false, error: errorInfo.message, errors };
        }
        
        const newJob = await jobAPI.createJob(jobData);
        this.jobs.push(newJob);
        
        return { success: true, job: newJob };
      } catch (error) {
        // 使用错误处理工具处理API错误
        const errorInfo = ErrorHandler.handleApiError(error, '创建职位失败');
        this.error = errorInfo.message;
        return { success: false, error: errorInfo.message, type: errorInfo.type };
      } finally {
        this.loading = false;
      }
    },

    // 更新职位
    async updateJob(jobId, jobData) {
      this.loading = true;
      this.error = null;
      
      try {
        const updatedJob = await jobAPI.updateJob(jobId, jobData);
        
        // 更新职位列表中的职位
        const index = this.jobs.findIndex(job => job.id === jobId);
        if (index !== -1) {
          this.jobs[index] = updatedJob;
        }
        
        // 如果是当前职位，也更新当前职位
        if (this.currentJob && this.currentJob.id === jobId) {
          this.currentJob = updatedJob;
        }
        
        return { success: true, job: updatedJob };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 删除职位
    async deleteJob(jobId) {
      this.loading = true;
      this.error = null;
      
      try {
        await jobAPI.deleteJob(jobId);
        
        // 从职位列表中移除
        this.jobs = this.jobs.filter(job => job.id !== jobId);
        
        // 如果是当前职位，清空当前职位
        if (this.currentJob && this.currentJob.id === jobId) {
          this.currentJob = null;
        }
        
        return { success: true };
      } catch (error) {
        this.error = error.message;
        return { success: false, error: error.message };
      } finally {
        this.loading = false;
      }
    },

    // 清空当前职位
    clearCurrentJob() {
      this.currentJob = null;
    },
    
    // 更新筛选条件
    updateFilters(newFilters) {
      this.filters = { ...this.filters, ...newFilters };
    },
    
    // 重置筛选条件
    resetFilters() {
      this.filters = {
        search: '',
        location: '',
        experience: '',
        education: '',
        salaryMin: '',
        salaryMax: '',
        companyName: '',
        sortBy: 'createdAt',
        order: 'desc'
      };
    },
  },
});