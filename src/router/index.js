import { createRouter, createWebHistory } from 'vue-router'
import Categories from '../views/CategoryManagement/index.vue'
import Products from '../views/ProductManagement/index.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/categories'
    },
    {
      path: '/categories',
      name: 'categories',
      component: Categories,
    },
    {
      path: '/products',
      name: 'products',
      component: Products,
    },
  ],
})

export default router
