/**
 * 错误处理工具
 * 提供统一的错误处理机制和错误消息管理
 */

/**
 * 错误类型枚举
 */
export const ErrorTypes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

/**
 * 错误消息映射
 */
export const ErrorMessages = {
  [ErrorTypes.NETWORK_ERROR]: '网络连接失败，请检查您的网络设置',
  [ErrorTypes.VALIDATION_ERROR]: '输入数据验证失败，请检查您的输入',
  [ErrorTypes.AUTHENTICATION_ERROR]: '身份验证失败，请重新登录',
  [ErrorTypes.AUTHORIZATION_ERROR]: '您没有权限执行此操作',
  [ErrorTypes.NOT_FOUND_ERROR]: '请求的资源不存在',
  [ErrorTypes.SERVER_ERROR]: '服务器内部错误，请稍后再试',
  [ErrorTypes.UNKNOWN_ERROR]: '发生未知错误，请稍后再试',
};

/**
 * HTTP状态码到错误类型的映射
 */
const StatusCodeToErrorType = {
  400: ErrorTypes.VALIDATION_ERROR,
  401: ErrorTypes.AUTHENTICATION_ERROR,
  403: ErrorTypes.AUTHORIZATION_ERROR,
  404: ErrorTypes.NOT_FOUND_ERROR,
  500: ErrorTypes.SERVER_ERROR,
  502: ErrorTypes.NETWORK_ERROR,
  503: ErrorTypes.SERVER_ERROR,
  504: ErrorTypes.NETWORK_ERROR,
};

/**
 * 错误处理类
 */
export class ErrorHandler {
  /**
   * 处理API错误
   * @param {Error} error - 错误对象
   * @param {string} defaultMessage - 默认错误消息
   * @returns {Object} 包含错误类型和消息的对象
   */
  static handleApiError(error, defaultMessage = '操作失败') {
    if (!error) {
      return {
        type: ErrorTypes.UNKNOWN_ERROR,
        message: defaultMessage,
      };
    }

    // 如果是网络错误
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      return {
        type: ErrorTypes.NETWORK_ERROR,
        message: ErrorMessages[ErrorTypes.NETWORK_ERROR],
      };
    }

    // 如果是响应错误
    if (error.response) {
      const status = error.response.status;
      const errorType = StatusCodeToErrorType[status] || ErrorTypes.UNKNOWN_ERROR;
      let message = ErrorMessages[errorType];

      // 尝试从响应中获取错误消息
      if (error.response.data && error.response.data.message) {
        message = error.response.data.message;
      }

      return {
        type: errorType,
        message,
        status,
      };
    }

    // 如果是自定义错误消息
    if (error.message) {
      return {
        type: ErrorTypes.UNKNOWN_ERROR,
        message: error.message,
      };
    }

    // 默认错误
    return {
      type: ErrorTypes.UNKNOWN_ERROR,
      message: defaultMessage,
    };
  }

  /**
   * 处理表单验证错误
   * @param {Object} errors - 错误对象
   * @returns {Object} 包含错误类型和消息的对象
   */
  static handleValidationError(errors) {
    if (!errors || typeof errors !== 'object') {
      return {
        type: ErrorTypes.VALIDATION_ERROR,
        message: '表单验证失败',
        errors: {},
      };
    }

    // 获取第一个错误消息
    const firstErrorField = Object.keys(errors)[0];
    const firstErrorMessage = firstErrorField ? errors[firstErrorField] : '表单验证失败';

    return {
      type: ErrorTypes.VALIDATION_ERROR,
      message: firstErrorMessage,
      errors,
    };
  }

  /**
   * 创建用户友好的错误消息
   * @param {Object} errorInfo - 错误信息对象
   * @returns {string} 用户友好的错误消息
   */
  static createUserFriendlyMessage(errorInfo) {
    if (!errorInfo) return '发生未知错误';

    // 如果有自定义消息，直接使用
    if (errorInfo.message && !ErrorMessages[errorInfo.type]) {
      return errorInfo.message;
    }

    // 根据错误类型返回对应的消息
    return ErrorMessages[errorInfo.type] || ErrorMessages[ErrorTypes.UNKNOWN_ERROR];
  }

  /**
   * 显示错误提示
   * @param {Object} errorInfo - 错误信息对象
   * @param {Function} callback - 错误处理回调函数
   */
  static showError(errorInfo, callback) {
    const message = this.createUserFriendlyMessage(errorInfo);
    
    if (typeof callback === 'function') {
      callback(message, errorInfo);
    } else {
      // 默认使用alert显示错误
      console.error('Error:', errorInfo);
      alert(message);
    }
  }

  /**
   * 记录错误日志
   * @param {Object} errorInfo - 错误信息对象
   * @param {Object} context - 错误上下文信息
   */
  static logError(errorInfo, context = {}) {
    const logData = {
      timestamp: new Date().toISOString(),
      ...errorInfo,
      context,
    };

    console.error('Error logged:', logData);
    
    // 在实际应用中，这里可以将错误发送到错误跟踪服务
    // 例如 Sentry, LogRocket 等
  }
}

/**
 * 错误边界组件辅助函数
 * 用于在Vue组件中捕获和处理错误
 */
export function createErrorBoundary(fallbackComponent) {
  return {
    data() {
      return {
        hasError: false,
        error: null,
        errorInfo: null,
      };
    },
    errorCaptured(err, vm, info) {
      this.hasError = true;
      this.error = err;
      this.errorInfo = info;
      
      // 处理错误
      const errorInfoObj = ErrorHandler.handleApiError(err);
      ErrorHandler.logError(errorInfoObj, { component: vm?.$options.name, info });
      
      // 阻止错误继续向上传播
      return false;
    },
    render() {
      if (this.hasError && fallbackComponent) {
        return fallbackComponent({
          error: this.error,
          errorInfo: this.errorInfo,
          reset: () => {
            this.hasError = false;
            this.error = null;
            this.errorInfo = null;
          },
        });
      }
      return this.$slots.default();
    },
  };
}

/**
 * 错误提示组件
 * 用于在Vue组件中显示错误消息
 */
export const ErrorDisplay = {
  props: {
    error: {
      type: [String, Object],
      default: null,
    },
    dismissible: {
      type: Boolean,
      default: true,
    },
    timeout: {
      type: Number,
      default: 5000, // 5秒后自动消失
    },
  },
  data() {
    return {
      visible: false,
      timer: null,
    };
  },
  computed: {
    errorMessage() {
      if (!this.error) return null;
      
      if (typeof this.error === 'string') {
        return this.error;
      }
      
      return ErrorHandler.createUserFriendlyMessage(this.error);
    },
  },
  watch: {
    error: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.show();
        } else {
          this.hide();
        }
      },
    },
  },
  methods: {
    show() {
      this.visible = true;
      
      if (this.timeout > 0) {
        this.timer = setTimeout(() => {
          this.hide();
        }, this.timeout);
      }
    },
    hide() {
      this.visible = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      this.$emit('dismissed');
    },
  },
  template: `
    <div v-if="visible" class="error-display">
      <div class="error-content">
        <div class="error-message">{{ errorMessage }}</div>
        <button v-if="dismissible" @click="hide" class="error-close">&times;</button>
      </div>
    </div>
  `,
};

/**
 * 全局错误处理插件
 * 用于在Vue应用中注册全局错误处理
 */
export const ErrorPlugin = {
  install(app, options = {}) {
    // 全局错误处理
    app.config.errorHandler = (err, vm, info) => {
      const errorInfoObj = ErrorHandler.handleApiError(err);
      ErrorHandler.logError(errorInfoObj, { component: vm?.$options.name, info });
      
      // 调用自定义错误处理函数
      if (options.onError && typeof options.onError === 'function') {
        options.onError(errorInfoObj, vm, info);
      }
    };

    // 提供全局错误处理方法
    app.provide('errorHandler', ErrorHandler);
    
    // 注册全局错误显示组件
    if (options.errorComponent) {
      app.component('ErrorDisplay', options.errorComponent);
    } else {
      app.component('ErrorDisplay', ErrorDisplay);
    }
  },
};