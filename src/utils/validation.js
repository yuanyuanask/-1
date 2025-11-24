/**
 * 表单验证工具
 * 提供常用的表单验证规则和验证函数
 */

/**
 * 验证规则
 */
export const validationRules = {
  // 必填验证
  required: (value, fieldName) => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return `${fieldName}不能为空`;
    }
    return null;
  },

  // 邮箱验证
  email: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return '请输入有效的邮箱地址';
    }
    return null;
  },

  // 手机号验证
  phone: (value) => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(value)) {
      return '请输入有效的手机号码';
    }
    return null;
  },

  // 密码验证
  password: (value) => {
    if (value.length < 6) {
      return '密码长度不能少于6位';
    }
    return null;
  },

  // 密码确认验证
  passwordConfirm: (value, fieldName, formData) => {
    if (value !== formData?.password) {
      return '两次输入的密码不一致';
    }
    return null;
  },

  // 用户名验证
  username: (value) => {
    if (value.length < 3) {
      return '用户名长度不能少于3位';
    }
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
      return '用户名只能包含字母、数字和下划线';
    }
    return null;
  },

  // 薪资范围验证
  salaryRange: (value) => {
    if (!value || value.trim() === '') {
      return '请输入薪资范围';
    }
    return null;
  },

  // 文本长度验证
  minLength: (value, minLength, fieldName) => {
    if (value.length < minLength) {
      return `${fieldName}长度不能少于${minLength}位`;
    }
    return null;
  },

  // 文本长度验证
  maxLength: (value, maxLength, fieldName) => {
    if (value.length > maxLength) {
      return `${fieldName}长度不能超过${maxLength}位`;
    }
    return null;
  },
};

/**
 * 验证器类
 */
export class FormValidator {
  constructor(validationSchema) {
    this.validationSchema = validationSchema;
    this.errors = {};
  }

  /**
   * 验证单个字段
   * @param {string} fieldName - 字段名
   * @param {any} value - 字段值
   * @param {Array} rules - 验证规则数组
   * @param {Object} formData - 整个表单数据
   * @returns {string|null} 错误信息或null
   */
  validateField(fieldName, value, rules, formData) {
    // 清空该字段的错误
    delete this.errors[fieldName];

    for (const rule of rules) {
      const error = rule(value, fieldName, formData);
      if (error) {
        this.errors[fieldName] = error;
        return error;
      }
    }

    return null;
  }

  /**
   * 验证整个表单
   * @param {Object} formData - 表单数据
   * @returns {boolean} 是否验证通过
   */
  validateForm(formData) {
    let isValid = true;
    this.errors = {};

    for (const [fieldName, rules] of Object.entries(this.validationSchema)) {
      const value = formData[fieldName];
      const error = this.validateField(fieldName, value, rules, formData);
      if (error) {
        isValid = false;
      }
    }

    return isValid;
  }

  /**
   * 获取字段错误信息
   * @param {string} fieldName - 字段名
   * @returns {string|null} 错误信息
   */
  getError(fieldName) {
    return this.errors[fieldName] || null;
  }

  /**
   * 获取所有错误信息
   * @returns {Object} 错误对象
   */
  getErrors() {
    return { ...this.errors };
  }

  /**
   * 清空所有错误
   */
  clearErrors() {
    this.errors = {};
  }

  /**
   * 清空指定字段的错误
   * @param {string} fieldName - 字段名
   */
  clearFieldError(fieldName) {
    delete this.errors[fieldName];
  }

  /**
   * 检查是否有错误
   * @returns {boolean} 是否有错误
   */
  hasErrors() {
    return Object.keys(this.errors).length > 0;
  }
}

/**
 * 创建验证器实例
 * @param {Object} validationSchema - 验证模式
 * @returns {FormValidator} 验证器实例
 */
export function createValidator(validationSchema) {
  return new FormValidator(validationSchema);
}

/**
 * 常用验证模式
 */
export const validationSchemas = {
  // 登录表单验证模式
  login: {
    username: [
      (value) => validationRules.required(value, '用户名'),
      (value) => validationRules.minLength(value, 3, '用户名'),
    ],
    password: [
      (value) => validationRules.required(value, '密码'),
      (value) => validationRules.minLength(value, 6, '密码'),
    ],
    role: [
      (value) => validationRules.required(value, '角色'),
    ],
  },

  // 注册表单验证模式
  register: {
    username: [
      (value) => validationRules.required(value, '用户名'),
      (value) => validationRules.minLength(value, 3, '用户名'),
      (value) => validationRules.username(value),
    ],
    password: [
      (value) => validationRules.required(value, '密码'),
      (value) => validationRules.minLength(value, 6, '密码'),
    ],
    confirmPassword: [
      (value) => validationRules.required(value, '确认密码'),
      (value, fieldName, formData) => validationRules.passwordConfirm(value, fieldName, formData),
    ],
    role: [
      (value) => validationRules.required(value, '角色'),
    ],
    email: [
      (value) => validationRules.required(value, '邮箱'),
      (value) => validationRules.email(value),
    ],
    phone: [
      (value) => validationRules.required(value, '手机号'),
      (value) => validationRules.phone(value),
    ],
    companyName: [
      (value, formData) => {
        // 只有招聘方需要验证公司名称
        if (formData?.role === 'employer') {
          return validationRules.required(value, '公司名称');
        }
        return null;
      },
    ],
  },

  // 职位发布表单验证模式
  postJob: {
    title: [
      (value) => validationRules.required(value, '职位名称'),
      (value) => validationRules.minLength(value, 2, '职位名称'),
    ],
    location: [
      (value) => validationRules.required(value, '工作地点'),
    ],
    salaryRange: [
      (value) => validationRules.required(value, '薪资范围'),
    ],
    experience: [
      (value) => validationRules.required(value, '经验要求'),
    ],
    education: [
      (value) => validationRules.required(value, '学历要求'),
    ],
    type: [
      (value) => validationRules.required(value, '工作类型'),
    ],
    description: [
      (value) => validationRules.required(value, '职位描述'),
      (value) => validationRules.minLength(value, 10, '职位描述'),
    ],
    requirements: [
      (value) => validationRules.required(value, '任职要求'),
      (value) => validationRules.minLength(value, 10, '任职要求'),
    ],
  },

  // 申请职位表单验证模式
  applyJob: {
    contact: [
      (value) => validationRules.required(value, '联系方式'),
    ],
  },
};