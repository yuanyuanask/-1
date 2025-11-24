import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { permissionDirective } from './utils/permissions'

const app = createApp(App)
const pinia = createPinia()

// 注册权限指令
app.directive('permission', permissionDirective)

app.use(pinia)
app.use(router)

app.mount('#app')
