<template>
  <footer class="bg-light text-dark py-4 mt-auto">
    <div class="container">
      <div class="row">
        <div class="col-md-4">
          <h5>招聘管理系统</h5>
          <p>为求职者和招聘者提供高效的招聘解决方案</p>
        </div>
        <div class="col-md-4">
          <h5>快速链接</h5>
          <ul class="list-unstyled">
            <li><router-link to="/" class="text-decoration-none">首页</router-link></li>
            <li><router-link to="/jobs" class="text-decoration-none">职位列表</router-link></li>
            <li><router-link to="/about" class="text-decoration-none">关于我们</router-link></li>
          </ul>
        </div>
        <div class="col-md-4">
          <h5>联系我们</h5>
          <p>邮箱: info@recruitment.com</p>
          <p>电话: 123-456-7890</p>
        </div>
      </div>
      <hr class="my-4">
      <div class="text-center">
        <p>&copy; {{ currentYear }} 招聘管理系统. 保留所有权利.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
footer {
  width: 100%;
}

.list-unstyled li {
  margin-bottom: 0.5rem;
}

.text-decoration-none {
  color: inherit;
}

.text-decoration-none:hover {
  color: #0d6efd;
}
</style>