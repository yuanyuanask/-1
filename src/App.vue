<script setup>
import { onMounted } from 'vue';
import { useUserStore } from './stores/user';
import AppLayout from './components/layout/AppLayout.vue';

const userStore = useUserStore();

onMounted(() => {
  // 应用启动时检查用户登录状态
  userStore.checkAuthStatus();
});
</script>

<template>
  <AppLayout />
</template>

<style>
/* 全局样式可以在这里添加 */
</style>
