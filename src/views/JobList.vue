<template>
  <div class="job-list">
    <div class="container">
      <header class="page-header">
        <h1>职位列表</h1>
        <div class="filters">
          <div class="search-box">
            <input
              type="text"
              v-model="jobStore.filters.search"
              placeholder="搜索职位、公司..."
              @input="applyFilters"
            />
          </div>
          <div class="filter-group">
            <select v-model="jobStore.filters.location" @change="applyFilters">
              <option value="">所有地区</option>
              <option v-for="location in uniqueLocations" :key="location" :value="location">
                {{ location }}
              </option>
            </select>
          </div>
          <div class="filter-group">
            <select v-model="jobStore.filters.experience" @change="applyFilters">
              <option value="">所有经验要求</option>
              <option value="不限">不限</option>
              <option value="应届生">应届生</option>
              <option value="1-3年">1-3年</option>
              <option value="3-5年">3-5年</option>
              <option value="5-10年">5-10年</option>
              <option value="10年以上">10年以上</option>
            </select>
          </div>
          <div class="filter-group">
            <select v-model="jobStore.filters.education" @change="applyFilters">
              <option value="">所有学历要求</option>
              <option value="不限">不限</option>
              <option value="大专">大专</option>
              <option value="本科">本科</option>
              <option value="硕士">硕士</option>
              <option value="博士">博士</option>
            </select>
          </div>
          <div class="filter-group">
            <select v-model="jobStore.filters.sortBy" @change="applyFilters">
              <option value="createdAt">发布时间</option>
              <option value="title">职位名称</option>
              <option value="companyName">公司名称</option>
            </select>
          </div>
          <div class="filter-group">
            <select v-model="jobStore.filters.order" @change="applyFilters">
              <option value="desc">降序</option>
              <option value="asc">升序</option>
            </select>
          </div>
          <button class="btn btn-outline" @click="resetFilters">重置</button>
        </div>
      </header>

      <div v-if="loading" class="loading">加载中...</div>
      
      <div v-else-if="jobs.length === 0" class="no-results">
        <p>没有找到符合条件的职位</p>
      </div>
      
      <div v-else class="job-grid">
        <div v-for="job in jobs" :key="job.id" class="job-card">
          <div class="job-header">
            <h2>{{ job.title }}</h2>
            <h3>{{ job.companyName }}</h3>
          </div>
          <div class="job-details">
            <div class="job-detail">
              <span class="icon">💰</span>
              <span>{{ job.salaryRange }}</span>
            </div>
            <div class="job-detail">
              <span class="icon">📍</span>
              <span>{{ job.location }}</span>
            </div>
            <div class="job-detail">
              <span class="icon">📚</span>
              <span>{{ job.experience }}</span>
            </div>
            <div class="job-detail">
              <span class="icon">🎓</span>
              <span>{{ job.education }}</span>
            </div>
          </div>
          <div class="job-footer">
            <router-link :to="`/jobs/${job.id}`" class="btn btn-outline">
              查看详情
            </router-link>
            <router-link 
              v-if="canApplyJobs" 
              :to="`/apply/${job.id}`" 
              class="btn btn-primary"
            >
              申请职位
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useJobStore } from '../stores/job';
import { useUserStore } from '../stores/user';
import { usePermissions } from '../composables/usePermissions';

const jobStore = useJobStore();
const userStore = useUserStore();
const { canViewJobs, canApplyJobs } = usePermissions();

const loading = computed(() => jobStore.loading);
const jobs = computed(() => jobStore.jobs);
const isLoggedIn = computed(() => userStore.isLoggedIn);
const isCandidate = computed(() => userStore.isCandidate);

// 获取所有不重复的地区
const uniqueLocations = computed(() => {
  const locations = [...new Set(jobs.value.map(job => job.location))];
  return locations;
});

// 应用筛选条件
const applyFilters = async () => {
  await jobStore.fetchJobs();
};

// 重置筛选条件
const resetFilters = async () => {
  jobStore.resetFilters();
  await jobStore.fetchJobs();
};

// 加载职位列表
const loadJobs = async () => {
  await jobStore.fetchJobs();
};

onMounted(() => {
  loadJobs();
});
</script>

<style scoped>
.job-list {
  padding: 2rem 0;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
}

.search-box {
  flex: 1;
  min-width: 200px;
}

.search-box input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.filter-group {
  min-width: 150px;
}

.filter-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  background-color: white;
}

.loading, .no-results {
  text-align: center;
  padding: 3rem 0;
  color: #6c757d;
}

.job-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.job-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.job-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.job-header {
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
}

.job-header h2 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.job-header h3 {
  margin: 0;
  color: #3498db;
  font-size: 1.1rem;
  font-weight: 400;
}

.job-details {
  padding: 1.5rem;
}

.job-detail {
  display: flex;
  align-items: center;
  margin-bottom: 0.75rem;
}

.job-detail:last-child {
  margin-bottom: 0;
}

.icon {
  margin-right: 0.5rem;
  font-size: 1.1rem;
}

.job-footer {
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #eee;
}

.btn {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-outline {
  border: 1px solid #3498db;
  color: #3498db;
}

.btn-outline:hover {
  background-color: #3498db;
  color: white;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover {
  background-color: #2980b9;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}
</style>