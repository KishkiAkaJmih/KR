<script setup>
import { ref, watch, onMounted } from 'vue'
import NavBar from './components/UI/NavBar.vue'
import LoginService from "./plugins/api/LoginService.js";

const drawer = ref(false)

onMounted(() => {
  const saved = localStorage.getItem('drawerState')
  if (saved !== null) drawer.value = JSON.parse(saved)
})


watch(drawer, (newVal) => {
  localStorage.setItem('drawerState', JSON.stringify(newVal))
})

function toggleDrawer() {
  drawer.value = !drawer.value
}
</script>

<template>
  <v-app>
    <NavBar @toggleDrawer="toggleDrawer" />
    <v-main>
      <v-container fluid class="pa-0">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>