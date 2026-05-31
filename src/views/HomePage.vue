<script setup>
import { ref, onMounted } from 'vue'
import tableService from '../plugins/api/TableService.js'
import { useRouter } from 'vue-router'

// Создаем ПУСТОЙ массив. Он заполнится автоматически из базы данных!
const router = useRouter()
const cars = ref([])

const openCarDetails = (id) => {
  router.push(`/car/${id}`)
}

onMounted(async () => {
  try {
    console.log("Запрашиваем машины из PostgreSQL...");
    const data = await tableService.getAllCars();
    cars.value = data;
    console.log("Успешно загружено машин:", cars.value.length);
  } catch (error) {
    console.error("Ошибка при загрузке автомобилей из БД:", error);
    alert("Ошибка загрузки машин. Проверь пути в TableService.js");
  }
})
</script>

<template>
  <div class="museum-bg pb-10">
    <v-container>
      <v-row class="mt-8 mb-6">
        <v-col cols="12" class="text-center">
          <h1 class="main-title">ЛЕГЕНДЫ ДЕВЯНОСТЫХ</h1>
          <p class="subtitle">Автомобили, ставшие легендами.</p>
        </v-col>
      </v-row>

      <v-row>
        <v-col v-for="car in cars" :key="car.id" cols="12" sm="6" md="6" lg="3">
          <v-card class="car-card" theme="dark">
            <v-img :src="car.image" height="200px" cover>
              <div class="year-badge">{{ car.year }}</div>
            </v-img>

            <v-card-title class="car-title">{{ car.brand.name }} {{ car.modelName }}</v-card-title>
            
            <v-card-subtitle class="car-country">
              <v-icon icon="mdi-map-marker" size="small" class="mr-1"></v-icon>
              {{ car.brand.country }}
            </v-card-subtitle>

            <v-card-text class="car-desc">
              {{ car.desc }}
            </v-card-text>

            <v-card-actions>
            <v-btn color="#00e5ff" variant="text" @click="openCarDetails(car.id)">Подробнее</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<style scoped>
.museum-bg {
  background-color: #0f0f1a;
  min-height: 100vh;
  color: white;
}
.main-title {
  font-size: 3rem;
  font-weight: 900;
  color: #fff;
  text-transform: uppercase;
  text-shadow: 0 0 10px #ff007f, 0 0 20px #ff007f;
  margin-bottom: 10px;
}
.subtitle {
  color: #00e5ff;
  font-size: 1.2rem;
  letter-spacing: 1px;
}
.car-card {
  background-color: #1a1a2d !important;
  border: 1px solid #333;
  transition: transform 0.3s, box-shadow 0.3s;
}
.car-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(255, 0, 127, 0.3);
  border-color: #ff007f;
}
.year-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 0, 127, 0.8);
  color: white;
  padding: 4px 10px;
  border-radius: 4px;
  font-weight: bold;
}
.car-title {
  font-weight: bold;
  font-size: 1.1rem;
  color: #fff;
}
.car-country {
  color: #00e5ff;
}
.car-desc {
  color: #aaa;
  line-height: 1.5;
  height: 80px;
  overflow: hidden;
}
</style>