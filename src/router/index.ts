import { createRouter, createWebHistory } from 'vue-router'
import CustomersView from '../views/CustomersView.vue'
import DashboardView from '../views/DashboardView.vue'
import DealsView from '../views/DealsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { title: 'Дашборд' },
    },
    {
      path: '/customers',
      name: 'customers',
      component: CustomersView,
      meta: { title: 'Клиенты' },
    },
    {
      path: '/deals',
      name: 'deals',
      component: DealsView,
      meta: { title: 'Воронка' },
    },
  ],
})

export default router
