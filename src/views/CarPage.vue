<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import tableService from '../plugins/api/TableService.js'

const route = useRoute()
const router = useRouter()

const car = ref(null)
const loading = ref(false)
const error = ref('')

// Переменные для добавления в избранное
const isAddingToFavorites = ref(false)
const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

const fullCarName = computed(() => {
  if (!car.value) return ''

  const brandName = car.value.brand?.name || ''
  const modelName = car.value.modelName || car.value.name || ''

  return `${brandName} ${modelName}`.trim()
})

const carCountry = computed(() => {
  return car.value?.brand?.country || car.value?.country || 'Не указано'
})

const galleryImages = computed(() => {
  if (!car.value) return []

  if (car.value.gallery && car.value.gallery.length > 0) {
    return car.value.gallery
  }

  if (car.value.image) {
    return [{ url: car.value.image }]
  }

  return []
})

const loadCar = async () => {
  try {
    loading.value = true
    error.value = ''

    const carId = route.params.id
    car.value = await tableService.getCarById(carId)

    console.log('Загружена машина:', car.value)
  } catch (err) {
    console.error('Ошибка загрузки машины:', err)
    error.value = 'Не удалось загрузить данные автомобиля'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/')
}

// === НОВАЯ ФУНКЦИЯ: ДОБАВЛЕНИЕ В ИЗБРАННОЕ ===
const addToFavorites = async () => {
  const userId = sessionStorage.getItem('recordId');

  // 1. Проверяем, авторизован ли пользователь
  if (!userId) {
    snackbar.value = {
      show: true,
      text: 'Для добавления в избранное необходимо войти в систему!',
      color: 'error'
    };
    return;
  }

  if (!car.value || !car.value.id) return;

  try {
    isAddingToFavorites.value = true;
    
    // 2. Отправляем запрос на сервер (используем тот метод, что добавили в TableService)
    await tableService.addToGarage(userId, car.value.id);

    // 3. Показываем сообщение об успехе
    snackbar.value = {
      show: true,
      text: 'Автомобиль успешно добавлен в Избранное!',
      color: 'success'
    };
  } catch (err) {
    console.error('Ошибка при добавлении в избранное:', err);
    snackbar.value = {
      show: true,
      text: 'Ошибка. Возможно, автомобиль уже в Избранном.',
      color: 'error'
    };
  } finally {
    isAddingToFavorites.value = false;
  }
}

onMounted(() => {
  loadCar()
})
</script>

<template>
  <div class="museum-bg">
    <v-container>
      <v-btn
        variant="outlined"
        color="#00e5ff"
        class="mb-6 retro-btn"
        prepend-icon="mdi-arrow-left"
        @click="goBack"
      >
        Назад в каталог
      </v-btn>

      <div v-if="loading" class="text-center mt-10">
        <v-progress-circular
          indeterminate
          color="#00e5ff"
          size="64"
        ></v-progress-circular>
        <p class="mt-4">Загрузка автомобиля...</p>
      </div>

      <v-alert
        v-else-if="error"
        type="error"
        variant="tonal"
        class="mt-4"
      >
        {{ error }}
      </v-alert>

      <v-row v-else-if="car">
        <v-col cols="12" md="7">
          <v-carousel
            v-if="galleryImages.length > 0"
            height="450"
            show-arrows="hover"
            hide-delimiters
            theme="dark"
            class="rounded-lg car-img"
          >
            <v-carousel-item
              v-for="(imageItem, index) in galleryImages"
              :key="imageItem.id || index"
              :src="imageItem.url"
              cover
            ></v-carousel-item>
          </v-carousel>

          <v-card
            v-else
            theme="dark"
            class="empty-image-card d-flex align-center justify-center"
            height="450"
          >
            <div class="text-center">
              <v-icon size="64" color="#ff007f">mdi-image-off</v-icon>
              <p class="mt-4">Изображения отсутствуют</p>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="5">
          <h1 class="car-title">
            {{ fullCarName }}
          </h1>

          <v-divider
            color="#ff007f"
            class="my-4 border-opacity-100"
            thickness="3"
          ></v-divider>

          <p class="car-desc mb-6">
            {{ car.fullDesc || car.desc }}
          </p>

          <v-card
            theme="dark"
            variant="outlined"
            class="specs-card pa-4"
          >
            <h3 class="mb-4 text-uppercase specs-title">
              Характеристики
            </h3>

            <div class="d-flex align-center mb-3">
              <v-icon color="#ff007f" class="mr-3">mdi-calendar</v-icon>
              <span><strong>Год выпуска:</strong> {{ car.year || 'Не указан' }}</span>
            </div>

            <div class="d-flex align-center mb-3">
              <v-icon color="#ff007f" class="mr-3">mdi-map-marker</v-icon>
              <span><strong>Страна:</strong> {{ carCountry }}</span>
            </div>

            <div v-if="car.engine" class="d-flex align-center mb-3">
              <v-icon color="#ff007f" class="mr-3">mdi-engine</v-icon>
              <span><strong>Двигатель:</strong> {{ car.engine }}</span>
            </div>

            <div v-if="car.power" class="d-flex align-center mb-3">
              <v-icon color="#ff007f" class="mr-3">mdi-lightning-bolt</v-icon>
              <span><strong>Мощность:</strong> {{ car.power }}</span>
            </div>

            <div v-if="car.speed" class="d-flex align-center">
              <v-icon color="#ff007f" class="mr-3">mdi-speedometer</v-icon>
              <span><strong>Макс. скорость:</strong> {{ car.speed }}</span>
            </div>
          </v-card>

          <v-btn
            color="#ff007f"
            variant="flat"
            size="large"
            class="mt-6 font-weight-bold w-100"
            @click="addToFavorites"
            :loading="isAddingToFavorites"
          >
            <v-icon class="mr-2">mdi-heart</v-icon>
            Добавить в избранное
          </v-btn>
        </v-col>
      </v-row>
    </v-container>

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="3000"
      location="top right"
    >
      <div class="d-flex align-center font-weight-bold">
        <v-icon left class="mr-2">{{ snackbar.color === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle' }}</v-icon>
        {{ snackbar.text }}
      </div>
      <template v-slot:actions>
        <v-btn variant="text" @click="snackbar.show = false">Закрыть</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<style scoped>
.museum-bg {
  background-color: #0f0f1a;
  min-height: 100vh;
  color: white;
  padding-top: 2rem;
  padding-bottom: 3rem;
}

.retro-btn {
  font-weight: bold;
}

.car-img {
  border: 2px solid #333;
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.2);
}

.empty-image-card {
  background-color: #1a1a2d !important;
  border: 2px solid #333;
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.2);
}

.car-title {
  font-size: 2.5rem;
  text-shadow: 0 0 10px #ff007f;
  color: white;
}

.car-desc {
  font-size: 1.1rem;
  line-height: 1.8;
  color: #ccc;
}

.specs-card {
  border-color: #00e5ff !important;
  background-color: rgba(26, 26, 45, 0.8) !important;
}

.specs-title {
  color: #00e5ff;
}
</style>