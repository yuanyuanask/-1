// API基础URL
const BASE_URL = 'http://localhost:3000';

// 导入错误处理工具
import { ErrorHandler } from '../utils/errorHandler.js';

// API请求函数
const apiRequest = async function apiRequest(url, options = {}) {
  try {
    const fullUrl = `${BASE_URL}${url}`;
    console.log('API请求URL:', fullUrl);
    console.log('API请求选项:', options);
    
    const response = await fetch(fullUrl, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      // 尝试解析错误信息，如果解析失败则使用默认错误消息
      let errorMessage = '请求失败';
      let errorData = {};
      try {
        errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        // 如果响应不是JSON格式，使用状态文本
        errorMessage = response.statusText || errorMessage;
      }
      
      // 创建一个带有响应信息的错误对象
      const error = new Error(errorMessage);
      error.response = {
        status: response.status,
        statusText: response.statusText,
        data: errorData,
      };
      throw error;
    }

    // 检查响应是否有内容
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    
    // 如果不是JSON，返回文本或空对象
    const text = await response.text();
    return text ? { data: text } : {};
  } catch (error) {
    // 使用错误处理工具处理错误
    const errorInfo = ErrorHandler.handleApiError(error);
    console.error('API请求错误:', errorInfo);
    
    // 重新抛出处理后的错误
    throw errorInfo;
  }
};

// 用户相关API
export const userAPI = {
  // 用户登录
  login: async (username, password) => {
    return apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  // 用户注册
  register: async (userData) => {
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // 获取用户信息
  getUser: async (userId) => {
    return apiRequest(`/users/${userId}`);
  },

  // 更新用户信息
  updateUser: async (userId, userData) => {
    return apiRequest(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  // 获取所有用户
  getAllUsers: async () => {
    return apiRequest('/users');
  },

  // 删除用户
  deleteUser: async (userId) => {
    return apiRequest(`/users/${userId}`, {
      method: 'DELETE',
    });
  },
};

// 职位相关API
export const jobAPI = {
  // 获取职位列表
  getJobs: async (filters = {}) => {
    // 构建查询字符串
    const queryParams = new URLSearchParams();
    
    // 添加筛选参数
    if (filters.search) {
      queryParams.append('q', filters.search);
    }
    if (filters.location) {
      queryParams.append('location', filters.location);
    }
    if (filters.experience) {
      queryParams.append('experience', filters.experience);
    }
    if (filters.education) {
      queryParams.append('education', filters.education);
    }
    if (filters.salaryMin) {
      queryParams.append('salaryMin', filters.salaryMin);
    }
    if (filters.salaryMax) {
      queryParams.append('salaryMax', filters.salaryMax);
    }
    if (filters.companyName) {
      queryParams.append('companyName', filters.companyName);
    }
    if (filters.sortBy) {
      queryParams.append('_sort', filters.sortBy);
    }
    if (filters.order) {
      queryParams.append('_order', filters.order);
    }
    
    const queryString = queryParams.toString();
    const url = queryString ? `/jobs?${queryString}` : '/jobs';
    
    return apiRequest(url);
  },

  // 获取职位详情
  getJob: async (jobId) => {
    return apiRequest(`/jobs/${jobId}`);
  },

  // 创建职位
  createJob: async (jobData) => {
    return apiRequest('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  },

  // 更新职位
  updateJob: async (jobId, jobData) => {
    return apiRequest(`/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(jobData),
    });
  },

  // 删除职位
  deleteJob: async (jobId) => {
    return apiRequest(`/jobs/${jobId}`, {
      method: 'DELETE',
    });
  },
};

// 申请相关API
export const applicationAPI = {
  // 获取申请列表
  getApplications: async () => {
    return apiRequest('/applications');
  },

  // 获取申请详情
  getApplication: async (applicationId) => {
    return apiRequest(`/applications/${applicationId}`);
  },

  // 提交申请
  createApplication: async (applicationData) => {
    return apiRequest('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  },

  // 更新申请状态
  updateApplication: async (applicationId, status) => {
    return apiRequest(`/applications/${applicationId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  // 删除申请
  deleteApplication: async (applicationId) => {
    return apiRequest(`/applications/${applicationId}`, {
      method: 'DELETE',
    });
  },
};