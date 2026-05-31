<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import loginService from '../plugins/api/LoginService.js'
import tableService from '../plugins/api/TableService.js'

const router = useRouter()
const user = ref(null)
const favoriteCars = ref([]) 
const isLoading = ref(true)

const isEditing = ref(false)
const isSaving = ref(false)
const editForm = ref({
  name: '',
  surname: '',
  password: ''
})

// Удаление машины из избранного
const removeCar = async (carId) => {
  const recordId = sessionStorage.getItem('recordId');
  if (!recordId) return;

  try {
    // 1. Отправляем запрос на удаление в БД
    await tableService.removeFromGarage(recordId, carId);
    
    // 2. Мгновенно удаляем машину с экрана (без перезагрузки страницы)
    favoriteCars.value = favoriteCars.value.filter(car => car.id !== carId);
    
  } catch (error) {
    console.error('Ошибка при удалении:', error);
    alert('Не удалось удалить автомобиль');
  }
}

onMounted(async () => {
  const recordId = sessionStorage.getItem('recordId')
  
  if (!recordId) {
    router.push('/')
    return
  }

  try {
    const userData = await loginService.getCurrentUser(recordId)
    user.value = userData
    
    if (userData.garage && Array.isArray(userData.garage)) {
      favoriteCars.value = userData.garage
    }
  } catch (error) {
    console.error("Ошибка при загрузке кабинета:", error)
  } finally {
    isLoading.value = false
  }
})

const startEditing = () => {
  editForm.value.name = user.value.name
  editForm.value.surname = user.value.surname
  editForm.value.password = ''
  isEditing.value = true
}

const cancelEditing = () => {
  isEditing.value = false
}

const saveUserData = async () => {
  if (!editForm.value.name || !editForm.value.surname) {
    return alert('Имя и фамилия не могут быть пустыми!')
  }

  isSaving.value = true
  try {
    const recordId = sessionStorage.getItem('recordId')
    
    const newData = {
      name: editForm.value.name,
      surname: editForm.value.surname,
      email: user.value.email 
    }
    
    if (editForm.value.password) {
      newData.password = editForm.value.password
    }

    await tableService.updateRecord(recordId, newData)
    
    user.value.name = editForm.value.name
    user.value.surname = editForm.value.surname
    
    window.dispatchEvent(new CustomEvent('user-updated'))
    
    isEditing.value = false
    alert('Данные успешно обновлены!')
  } catch (error) {
    console.error("Ошибка при сохранении:", error)
    alert('Ошибка при обращении к серверу')
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <!-- Обертка для темного фона на всю страницу -->
  <div class="museum-bg">
    <v-container class="pt-8" v-if="!isLoading">
      
      <!-- БЛОК ИНФОРМАЦИИ О ПОЛЬЗОВАТЕЛЕ -->
      <v-card theme="dark" class="profile-card mb-8">
        <v-card-text>
          
          <!-- РЕЖИМ ПРОСМОТРА -->
          <div v-if="!isEditing" class="d-flex align-center justify-space-between w-100">
            <div class="d-flex align-center">
              <v-avatar size="80" color="#ff007f" class="mr-6">
                <v-icon size="40" color="white">mdi-account-tie</v-icon>
              </v-avatar>
              <div>
                <h2 class="neon-text-blue text-h4 font-weight-bold mb-1">
                  {{ user?.surname }} {{ user?.name }}
                </h2>
                <div class="text-subtitle-1 text-grey-lighten-1">
                  <v-icon left color="grey">mdi-email</v-icon>
                  {{ user?.email }}
                </div>
                <!-- Надпись СТАТУС удалена отсюда -->
              </div>
            </div>
            
            <v-btn icon="mdi-pencil" color="#00e5ff" variant="tonal" @click="startEditing" title="Редактировать профиль"></v-btn>
          </div>

          <!-- РЕЖИМ РЕДАКТИРОВАНИЯ -->
          <div v-else>
            <div class="d-flex align-center mb-4">
              <v-icon color="#00e5ff" class="mr-2">mdi-account-edit</v-icon>
              <h3 class="text-h5 neon-text-blue">Редактирование профиля</h3>
            </div>
            
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field label="Имя" v-model="editForm.name" variant="outlined" color="#00e5ff"></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field label="Фамилия" v-model="editForm.surname" variant="outlined" color="#00e5ff"></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-text-field 
                  label="Новый пароль (оставьте пустым, если не хотите менять)" 
                  v-model="editForm.password" 
                  type="password" 
                  variant="outlined" 
                  color="#ff007f"
                ></v-text-field>
              </v-col>
            </v-row>
            
            <div class="d-flex justify-end mt-2">
              <v-btn variant="text" color="grey" class="mr-4" @click="cancelEditing">Отмена</v-btn>
              <v-btn color="#00e5ff" variant="flat" class="font-weight-bold black--text" @click="saveUserData" :loading="isSaving">
                Сохранить
              </v-btn>
            </div>
          </div>

        </v-card-text>
      </v-card>

      <v-divider color="#ff007f" class="mb-8 border-opacity-100" :thickness="2"></v-divider>

      <!-- БЛОК ИЗБРАННОГО -->
      <h2 class="neon-text-pink text-h4 font-weight-bold mb-6 text-center">ИЗБРАННОЕ</h2>

      <!-- Если в избранном пусто -->
      <v-row v-if="favoriteCars.length === 0">
        <v-col cols="12">
          <v-card theme="dark" class="empty-garage-card text-center pa-10">
            <v-icon size="64" color="grey-darken-2" class="mb-4">mdi-heart-broken-outline</v-icon>
            <h3 class="text-h6 text-grey-lighten-1">В избранном пока пусто...</h3>
            <p class="text-grey mb-4">Перейдите на главную страницу, чтобы добавить авто в свою коллекцию.</p>
            <v-btn color="#00e5ff" variant="outlined" @click="router.push('/')">
              Смотреть каталог
            </v-btn>
          </v-card>
        </v-col>
      </v-row>

      <!-- Если машины есть в избранном -->
      <v-row v-else>
        <v-col v-for="car in favoriteCars" :key="car.id" cols="12" sm="6" md="4">
          <v-card theme="dark" class="car-card">
            <!-- Подставляем картинку из БД, если ее нет - ставим заглушку -->
            <v-img :src="car.image || 'https://via.placeholder.com/400x250/1a1a2d/ff007f?text=Retro+Car'" height="200" cover></v-img>
            
            <v-card-title class="neon-text-blue">{{ car.modelName || 'Неизвестное Авто' }}</v-card-title>
            <v-card-subtitle>{{ car.year || '199X' }} год</v-card-subtitle>
            
                        <v-card-actions class="px-4 pb-4">
              <!-- Кнопка удаления (Иконка разбитого сердца) -->
              <v-btn 
                icon="mdi-heart-broken" 
                color="error" 
                variant="tonal" 
                size="small"
                title="Удалить из избранного"
                @click="removeCar(car.id)"
              ></v-btn>
              
              <v-spacer></v-spacer>
              
              <v-btn 
                color="#ff007f" 
                variant="outlined" 
                @click="router.push(`/car/${car.id}`)"
              >
                Смотреть
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <!-- Загрузочный экран -->
    <v-container v-else class="d-flex justify-center align-center" style="height: 60vh;">
      <v-progress-circular indeterminate color="#00e5ff" size="64"></v-progress-circular>
    </v-container>
  </div>
</template>

<style scoped>
/* Добавлен класс для темного фона на всю страницу */
.museum-bg {
  background-color: #0f0f1a;
  min-height: 100vh;
  color: white;
  padding-bottom: 3rem;
}

.profile-card {
  background-color: #1a1a2d;
  border-left: 5px solid #00e5ff;
  border-right: 5px solid #ff007f;
  transition: all 0.3s ease;
}

.empty-garage-card {
  background-color: rgba(26, 26, 45, 0.7);
  border: 1px dashed #00e5ff;
}

.car-card {
  background-color: #1a1a2d;
  border: 1px solid rgba(0, 229, 255, 0.3);
  transition: transform 0.2s, box-shadow 0.2s;
}

.car-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 0 15px rgba(0, 229, 255, 0.5);
}

.neon-text-blue {
  color: #fff;
  text-shadow: 0 0 5px #00e5ff, 0 0 10px #00e5ff;
}

.neon-text-pink {
  color: #fff;
  text-shadow: 0 0 5px #ff007f, 0 0 10px #ff007f;
}
</style>