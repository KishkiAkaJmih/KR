import { createRouter, createWebHistory } from 'vue-router'

import HomePage from './views/HomePage.vue'
import CarPage from './views/CarPage.vue'
import GaragePage from './views/GaragePage.vue'
import AdminPage from './views/AdminPage.vue'

const routes = [
  { path: '/', name: 'Home', component: HomePage },
  { path: '/car/:id', name: 'CarDetails', component: CarPage },
  { 
    path: '/garage', 
    name: 'Garage', 
    component: GaragePage,
    meta: { requiresAuth: true } 
  },
  { 
    path: '/admin', 
    name: 'Admin', 
    component: AdminPage,
    meta: { requiresAuth: true, requiresAdmin: true } 
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {

  const isAuthenticated = !!sessionStorage.getItem('recordId');
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/'); 
  } else {
    next(); 
  }
})

export default router