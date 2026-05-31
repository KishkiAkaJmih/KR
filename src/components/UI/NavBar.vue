<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Authorization from "./Authorization.vue";
import loginService from "../../plugins/api/LoginService.js";

const router = useRouter()

const login = ref(false); 
const isLoggedIn = ref(false); 
const currentUser = ref(null); 

const fullName = computed(() => {
  if (!currentUser.value || !currentUser.value.surname || !currentUser.value.name) {
    return 'Пользователь'; 
  }
  return `${currentUser.value.surname} ${currentUser.value.name.charAt(0)}.`
})

const openLogin = () => {
  login.value = true;
}

const goToCabinet = () => {
  if (currentUser.value.role === 'ADMIN') {
    router.push('/admin');
  } else {
    router.push('/garage');
  }
}

const fetchCurrentUser = async (recordId) => {
  try {
    const userData = await loginService.getCurrentUser(recordId);
    currentUser.value = userData; 
    isLoggedIn.value = true;      
  } catch (error) {
    console.error("Ошибка получения пользователя:", error);
    logout(); 
  }
}

const onLoginSuccess = (response) => {
  if (response.recordId) {
    sessionStorage.setItem('recordId', response.recordId); 
    
    // БЕРЕМ ДАННЫЕ НАПРЯМУЮ ИЗ ОТВЕТА АВТОРИЗАЦИИ (МГНОВЕННО)
    currentUser.value = {
      id: response.recordId,
      name: response.name,
      surname: response.surname,
      role: response.role
    };
    isLoggedIn.value = true;
  }
}

const refreshUserData = () => {
  const savedRecordId = sessionStorage.getItem('recordId');
  if (savedRecordId) {
    fetchCurrentUser(savedRecordId);
  }
}

onMounted(() => {
  refreshUserData();
  window.addEventListener('user-updated', refreshUserData);
})

onUnmounted(() => {
  window.removeEventListener('user-updated', refreshUserData);
})

const logout = () => {
  isLoggedIn.value = false;
  currentUser.value = null;
  sessionStorage.removeItem('recordId'); 
  router.push('/'); 
}
</script>

<template>
  <v-app-bar style="background-color: #1a1a2d; border-bottom: 2px solid #ff007f;" app>
    <v-toolbar-title>
      <div class="d-flex align-center cursor-pointer ml-4" @click="router.push('/')">
        <v-icon icon="mdi-car-sports" class="mr-2 retro-icon"></v-icon>
        <span class="retro-logo">МУЗЕЙ АВТО 90-Х</span>
      </div>
    </v-toolbar-title>

    <v-spacer></v-spacer>

    <v-btn v-if="!isLoggedIn" class="text-none retro-btn mr-6" @click="openLogin" variant="outlined"> 
      Войти
    </v-btn>

    <div v-else class="d-flex align-center ml-4 mr-6">
      <v-btn variant="text" @click="goToCabinet" class="text-none mr-2 retro-user-btn">
        <v-icon left class="mr-2" color="#00e5ff">mdi-account-tie</v-icon>
        {{ fullName }}
      </v-btn>
      <v-btn icon="mdi-logout" variant="text" style="color: #ff007f;" @click="logout" title="Выйти"></v-btn>
    </div>

    <authorization v-model="login" @login-success="onLoginSuccess"/>
  </v-app-bar>
</template>

<style scoped>
.retro-logo {
  color: #fff;
  font-family: 'Courier New', Courier, monospace;
  font-weight: 900;
  letter-spacing: 2px;
  text-shadow: 0 0 5px #ff007f, 0 0 10px #ff007f;
}
.retro-icon {
  color: #ff007f;
  text-shadow: 0 0 10px #ff007f;
}
.retro-btn {
  color: #00e5ff !important;
  border-color: #00e5ff;
  box-shadow: 0 0 5px #00e5ff inset;
  font-weight: bold;
}
.retro-user-btn {
  color: #fff !important;
  font-weight: bold;
  letter-spacing: 1px;
  font-size: 1.1rem;
}
.retro-user-btn:hover {
  text-shadow: 0 0 10px #00e5ff;
}
.cursor-pointer {
  cursor: pointer;
  transition: opacity 0.2s;
}
.cursor-pointer:hover {
  opacity: 0.8; 
}
</style>