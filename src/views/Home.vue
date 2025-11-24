<template>
  <div class="home">
    <header class="hero">
      <div class="container">
        <h1>招聘管理系统</h1>
        <p>连接招聘方与应聘方的桥梁</p>
        <div class="cta-buttons">
          <router-link to="/jobs" class="btn btn-primary">浏览职位</router-link>
          <router-link v-if="!isLoggedIn" to="/login" class="btn btn-secondary">登录/注册</router-link>
          <router-link v-if="isLoggedIn && isEmployer" to="/employer/dashboard" class="btn btn-secondary">招聘方控制台</router-link>
          <router-link v-if="isLoggedIn && isCandidate" to="/candidate/dashboard" class="btn btn-secondary">应聘方控制台</router-link>
          <router-link v-if="isLoggedIn && isAdmin" to="/admin/dashboard" class="btn btn-secondary">管理员控制台</router-link>
        </div>
      </div>
    </header>

    <section class="features">
      <div class="container">
        <h2>系统功能</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>招聘方功能</h3>
            <ul>
              <li>发布职位信息</li>
              <li>管理已发布职位</li>
              <li>查看申请情况</li>
              <li>处理应聘申请</li>
            </ul>
          </div>
          <div class="feature-card">
            <h3>应聘方功能</h3>
            <ul>
              <li>浏览职位列表</li>
              <li>查看职位详情</li>
              <li>提交职位申请</li>
              <li>管理个人申请</li>
            </ul>
          </div>
          <div class="feature-card">
            <h3>管理员功能</h3>
            <ul>
              <li>用户管理</li>
              <li>职位管理</li>
              <li>申请管理</li>
              <li>系统监控</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useUserStore } from '../stores/user';

const userStore = useUserStore();

const isLoggedIn = computed(() => userStore.isLoggedIn);
const isEmployer = computed(() => userStore.isEmployer);
const isCandidate = computed(() => userStore.isCandidate);
const isAdmin = computed(() => userStore.isAdmin);
</script>

<style scoped>
.home {
  min-height: 100vh;
}

.hero {
  background: linear-gradient(135deg, #3498db 0%, #2c3e50 100%);
  padding: 6rem 0;
  text-align: center;
  color: white;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/></svg>');
  background-size: 100px 100px;
  z-index: 1;
}

.hero .container {
  position: relative;
  z-index: 2;
}

.hero h1 {
  font-size: 3rem;
  color: white;
  margin-bottom: 1rem;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  animation: fadeInDown 0.8s ease-out;
}

.hero p {
  font-size: 1.4rem;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 2.5rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  animation: fadeInUp 0.8s ease-out 0.2s both;
}

.cta-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
  animation: fadeInUp 0.8s ease-out 0.4s both;
}

.btn {
  display: inline-block;
  padding: 0.9rem 2rem;
  border-radius: 50px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: 0.9rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.btn-primary {
  background-color: white;
  color: #3498db;
}

.btn-primary:hover {
  background-color: #f8f9fa;
}

.btn-secondary {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-secondary:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.features {
  padding: 5rem 0;
  background-color: #f8f9fa;
}

.features h2 {
  text-align: center;
  margin-bottom: 3rem;
  color: #2c3e50;
  font-size: 2.5rem;
  font-weight: 700;
  position: relative;
}

.features h2::after {
  content: '';
  display: block;
  width: 80px;
  height: 4px;
  background: linear-gradient(to right, #3498db, #2c3e50);
  margin: 1rem auto 0;
  border-radius: 2px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 2.5rem;
}

.feature-card {
  background-color: white;
  border-radius: 12px;
  padding: 2.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 5px;
  height: 100%;
  background: linear-gradient(to bottom, #3498db, #2c3e50);
  transform: scaleY(0);
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.feature-card:hover::before {
  transform: scaleY(1);
}

.feature-card h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  font-weight: 600;
  position: relative;
  padding-left: 40px;
}

.feature-card h3::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  background: linear-gradient(135deg, #3498db, #2c3e50);
  border-radius: 50%;
}

.feature-card:nth-child(1) h3::before {
  background: linear-gradient(135deg, #3498db, #2980b9);
}

.feature-card:nth-child(2) h3::before {
  background: linear-gradient(135deg, #2ecc71, #27ae60);
}

.feature-card:nth-child(3) h3::before {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
}

.feature-card ul {
  list-style-type: none;
  padding: 0;
}

.feature-card li {
  padding: 0.8rem 0;
  border-bottom: 1px solid #eee;
  position: relative;
  padding-left: 30px;
  transition: all 0.3s ease;
}

.feature-card li:last-child {
  border-bottom: none;
}

.feature-card li::before {
  content: '✓';
  position: absolute;
  left: 0;
  top: 0.8rem;
  color: #3498db;
  font-weight: bold;
}

.feature-card:nth-child(1) li::before {
  color: #3498db;
}

.feature-card:nth-child(2) li::before {
  color: #2ecc71;
}

.feature-card:nth-child(3) li::before {
  color: #e74c3c;
}

.feature-card li:hover {
  padding-left: 35px;
  color: #2c3e50;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* 动画 */
@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero {
    padding: 4rem 0;
  }
  
  .hero h1 {
    font-size: 2.5rem;
  }
  
  .hero p {
    font-size: 1.2rem;
  }
  
  .cta-buttons {
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
  }
  
  .btn {
    width: 250px;
    text-align: center;
  }
  
  .features {
    padding: 3rem 0;
  }
  
  .features h2 {
    font-size: 2rem;
  }
  
  .feature-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .feature-card {
    padding: 2rem;
  }
}

@media (max-width: 480px) {
  .hero {
    padding: 3rem 0;
  }
  
  .hero h1 {
    font-size: 2rem;
  }
  
  .hero p {
    font-size: 1rem;
    margin-bottom: 2rem;
  }
  
  .cta-buttons {
    gap: 0.5rem;
  }
  
  .btn {
    width: 200px;
    padding: 0.75rem 1.5rem;
    font-size: 0.8rem;
  }
  
  .features {
    padding: 2rem 0;
  }
  
  .features h2 {
    font-size: 1.75rem;
    margin-bottom: 2rem;
  }
  
  .feature-grid {
    gap: 1.5rem;
  }
  
  .feature-card {
    padding: 1.5rem;
  }
  
  .feature-card h3 {
    font-size: 1.25rem;
    padding-left: 35px;
  }
  
  .feature-card h3::before {
    width: 25px;
    height: 25px;
  }
  
  .feature-card li {
    padding: 0.6rem 0;
    padding-left: 25px;
    font-size: 0.9rem;
  }
  
  .feature-card li::before {
    top: 0.6rem;
  }
}
</style>