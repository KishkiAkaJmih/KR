<script setup>
import { ref, onMounted } from 'vue'
import tableService from '../plugins/api/TableService.js'

const activeTab = ref('users')
const users = ref([])
const cars = ref([])
const brands = ref([])

// === Модалки и данные ===
const showUserDialog = ref(false)
const newUser = ref({ name: '', surname: '', email: '', password: '', role: 'USER' })

const showBrandDialog = ref(false)
const newBrand = ref({ name: '', country: '' })

const newCar = ref({ brandId: null, modelName: '', year: '', desc: '', fullDesc: '', image: '', engine: '', power: '', speed: '', galleryUrls: '' })

// Модалка редактирования авто
const showEditCarDialog = ref(false)
const editCarId = ref(null)
const editingCar = ref({ brandId: null, modelName: '', year: '', desc: '', fullDesc: '', image: '', engine: '', power: '', speed: '', galleryUrls: '' })

// Загрузка
const loadData = async () => {
  try {
    users.value = await tableService.getAllUsers()
    cars.value = await tableService.getAllCars()
    brands.value = await tableService.getAllBrands()
  } catch (error) {
    console.error('Ошибка загрузки данных:', error)
  }
}

// === ПОЛЬЗОВАТЕЛИ ===
const banUser = async (id, role) => {
  if (role === 'ADMIN') return alert('Нельзя забанить администратора!')
  if (confirm('Точно забанить этого пользователя?')) {
    await tableService.deleteRecord(id)
    alert('Пользователь забанен!')
    await loadData()
  }
}

const createUser = async () => {
  if (!newUser.value.email || !newUser.value.password) return alert('Заполните email и пароль!')
  await tableService.createUser(newUser.value)
  alert('Пользователь создан!')
  showUserDialog.value = false
  newUser.value = { name: '', surname: '', email: '', password: '', role: 'USER' }
  await loadData()
}

// === БРЕНДЫ ===
const createBrand = async () => {
  if (!newBrand.value.name) return alert('Введите название марки!')
  
  // ЛОКАЛЬНАЯ ПРОВЕРКА НА ДУБЛИКАТ:
  // Ищем марку с таким же именем (игнорируя большие/маленькие буквы)
  const isDuplicate = brands.value.find(
    b => b.name.toLowerCase() === newBrand.value.name.toLowerCase()
  );
  if (isDuplicate) return alert('Ошибка: Марка с таким названием уже существует!');

  try {
    await tableService.createBrand(newBrand.value)
    alert('Новая марка добавлена!')
    
    showBrandDialog.value = false
    newBrand.value = { name: '', country: '' } 
    brands.value = await tableService.getAllBrands() 
  } catch (error) {
    console.error('Ошибка создания бренда:', error)
    alert('Не удалось создать марку. Возможно, она уже есть в базе.')
  }
}

// === МАШИНЫ (Создать, Редактировать, Удалить) ===
const createCar = async () => {
  if (!newCar.value.brandId || !newCar.value.modelName) return alert('Выберите марку и укажите модель!')
  try {
    const galleryArray = newCar.value.galleryUrls.split('\n').map(url => url.trim()).filter(url => url !== '');
    const payload = { ...newCar.value, gallery: galleryArray };
    await tableService.createCar(payload)
    alert('Автомобиль добавлен в базу!')
    newCar.value = { brandId: null, modelName: '', year: '', desc: '', fullDesc: '', image: '', engine: '', power: '', speed: '', galleryUrls: '' }
    await loadData()
  } catch (error) {
    alert('Не удалось создать автомобиль')
  }
}

const openEditCar = async (id) => {
  try {
    const carData = await tableService.getCarById(id);
    editCarId.value = carData.id;
    editingCar.value = {
      brandId: carData.brandId,
      modelName: carData.modelName,
      year: carData.year,
      desc: carData.desc,
      fullDesc: carData.fullDesc,
      image: carData.image,
      engine: carData.engine,
      power: carData.power,
      speed: carData.speed,
      // Превращаем массив объектов галереи обратно в текст с переносами строк
      galleryUrls: carData.gallery ? carData.gallery.map(g => g.url).join('\n') : ''
    };
    showEditCarDialog.value = true;
  } catch (error) {
    alert('Не удалось загрузить данные машины для редактирования');
  }
}

const saveEditedCar = async () => {
  try {
    const galleryArray = editingCar.value.galleryUrls.split('\n').map(url => url.trim()).filter(url => url !== '');
    const payload = { ...editingCar.value, gallery: galleryArray };
    
    await tableService.updateCar(editCarId.value, payload);
    alert('Данные автомобиля успешно обновлены!');
    showEditCarDialog.value = false;
    await loadData();
  } catch (error) {
    alert('Ошибка при сохранении автомобиля');
  }
}

const deleteCar = async (id) => {
  if (confirm('Точно удалить этот автомобиль из базы?')) {
    await tableService.deleteCar(id);
    alert('Автомобиль удален!');
    await loadData();
  }
}

onMounted(() => { loadData() })
</script>

<template>
  <div class="museum-bg pb-10">
    <v-container>
      <h1 class="text-white mt-6 mb-6 retro-title">
        <v-icon color="#ff007f" class="mr-3">mdi-shield-crown</v-icon> ПАНЕЛЬ УПРАВЛЕНИЯ
      </h1>

      <v-tabs v-model="activeTab" color="#ff007f" bg-color="rgba(26, 26, 45, 0.6)" theme="dark" class="rounded-t-lg mb-4">
        <v-tab value="users" class="font-weight-bold text-white text-uppercase" style="opacity: 1; letter-spacing: 1px;">
          <v-icon left class="mr-2">mdi-account-group</v-icon> Пользователи
        </v-tab>
        <v-tab value="cars" class="font-weight-bold text-white text-uppercase" style="opacity: 1; letter-spacing: 1px;">
          <v-icon left class="mr-2">mdi-car</v-icon> Автомобили
        </v-tab>
      </v-tabs>

      <div v-if="activeTab === 'users'">
        <v-btn color="#00e5ff" variant="tonal" class="mb-4" @click="showUserDialog = true">
          <v-icon class="mr-2">mdi-account-plus</v-icon> Создать пользователя
        </v-btn>

        <v-table theme="dark" class="rounded-lg admin-table" height="500px" fixed-header>
          <thead>
            <tr><th>ID</th><th>Имя</th><th>Фамилия</th><th>Email</th><th>Роль</th><th>Действия</th></tr>
          </thead>
          <tbody>
            <template v-for="user in users" :key="user.id">
              <tr v-if="user.role !== 'ADMIN'">
                <td>{{ user.id }}</td><td>{{ user.name }}</td><td>{{ user.surname }}</td><td>{{ user.email }}</td>
                <td><v-chip color="#00e5ff" size="small">{{ user.role }}</v-chip></td>
                <td>
                  <v-btn color="error" size="small" variant="outlined" @click="banUser(user.id, user.role)">
                    <v-icon class="mr-1">mdi-gavel</v-icon> Бан
                  </v-btn>
                </td>
              </tr>
            </template>
          </tbody>
        </v-table>
      </div>

      <div v-if="activeTab === 'cars'">
        <v-card theme="dark" class="pa-6 rounded-lg admin-card mb-6" variant="outlined">
          <h2 class="mb-4 text-white">Добавить новый автомобиль</h2>
          <v-row>
            <v-col cols="12" md="6">
              
              <div class="d-flex align-center mb-4">
                <v-select v-model="newCar.brandId" :items="brands" item-title="name" item-value="id" label="Марка" variant="outlined" color="#00e5ff" theme="dark" hide-details class="flex-grow-1 text-white"></v-select>
                
                <v-btn 
                  color="#00e5ff" 
                  variant="tonal" 
                  class="ml-3 rounded-md" 
                  height="56" 
                  width="56" 
                  min-width="56"
                  title="Добавить новую марку" 
                  @click="showBrandDialog = true"
                >
                  <v-icon size="x-large">mdi-plus</v-icon>
                </v-btn>
              </div>

              <v-text-field v-model="newCar.modelName" label="Модель" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="newCar.year" label="Год выпуска" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="newCar.engine" label="Двигатель" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="newCar.power" label="Мощность" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="newCar.speed" label="Макс. скорость" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="newCar.image" label="Главная картинка (URL)" variant="outlined" color="#ff007f" theme="dark" class="text-white"></v-text-field>
              <v-textarea v-model="newCar.galleryUrls" label="Галерея (URL, каждая с новой строки)" variant="outlined" color="#ff007f" theme="dark" rows="3" class="text-white"></v-textarea>
              <v-textarea v-model="newCar.desc" label="Краткое описание" variant="outlined" color="#ff007f" theme="dark" rows="2" class="text-white"></v-textarea>
              <v-textarea v-model="newCar.fullDesc" label="Полное описание" variant="outlined" color="#ff007f" theme="dark" rows="4" class="text-white"></v-textarea>
            </v-col>
          </v-row>
          <v-btn color="#ff007f" size="large" class="mt-4 w-100 font-weight-bold" @click="createCar">
            <v-icon class="mr-2">mdi-content-save</v-icon> Сохранить автомобиль
          </v-btn>
        </v-card>

        <h2 class="text-white mb-4">База экспонатов</h2>
        <v-table theme="dark" class="rounded-lg admin-table" height="500px" fixed-header>
          <thead>
            <tr><th>ID</th><th>Фото</th><th>Марка</th><th>Модель</th><th>Год</th><th>Действия</th></tr>
          </thead>
          <tbody>
            <tr v-for="car in cars" :key="car.id">
              <td>{{ car.id }}</td>
              <td><v-img v-if="car.image" :src="car.image" width="80" height="50" cover class="rounded"></v-img></td>
              <td>{{ car.brand?.name || 'Не указано' }}</td>
              <td>{{ car.modelName }}</td>
              <td>{{ car.year }}</td>
              <td>
                <v-btn color="#00e5ff" size="small" variant="text" icon="mdi-pencil" @click="openEditCar(car.id)" title="Редактировать"></v-btn>
                <v-btn color="#ff007f" size="small" variant="text" icon="mdi-delete" @click="deleteCar(car.id)" title="Удалить"></v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>
    </v-container>

    <v-dialog v-model="showEditCarDialog" max-width="900">
      <v-card theme="dark" class="admin-card">
        <v-card-title class="text-white mt-2 pb-0"><v-icon color="#00e5ff" class="mr-2">mdi-pencil</v-icon>Редактировать автомобиль</v-card-title>
        <v-card-text class="pt-6">
          <v-row>
            <v-col cols="12" md="6">
              <v-select v-model="editingCar.brandId" :items="brands" item-title="name" item-value="id" label="Марка" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-select>
              <v-text-field v-model="editingCar.modelName" label="Модель" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="editingCar.year" label="Год выпуска" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="editingCar.engine" label="Двигатель" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="editingCar.power" label="Мощность" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
              <v-text-field v-model="editingCar.speed" label="Макс. скорость" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="editingCar.image" label="Главная картинка (URL)" variant="outlined" color="#ff007f" theme="dark" class="text-white"></v-text-field>
              <v-textarea v-model="editingCar.galleryUrls" label="Галерея (URL, каждая с новой строки)" variant="outlined" color="#ff007f" theme="dark" rows="3" class="text-white"></v-textarea>
              <v-textarea v-model="editingCar.desc" label="Краткое описание" variant="outlined" color="#ff007f" theme="dark" rows="2" class="text-white"></v-textarea>
              <v-textarea v-model="editingCar.fullDesc" label="Полное описание" variant="outlined" color="#ff007f" theme="dark" rows="4" class="text-white"></v-textarea>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn color="grey" @click="showEditCarDialog = false">Отмена</v-btn>
          <v-btn color="#00e5ff" variant="flat" class="font-weight-bold" @click="saveEditedCar">Сохранить изменения</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="showUserDialog" max-width="500">
      <v-card theme="dark" class="admin-card">
        <v-card-title class="text-white mt-2">Новый пользователь</v-card-title>
        <v-card-text>
          <v-text-field v-model="newUser.name" label="Имя" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
          <v-text-field v-model="newUser.surname" label="Фамилия" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
          <v-text-field v-model="newUser.email" label="Email" variant="outlined" color="#ff007f" theme="dark" class="text-white"></v-text-field>
          <v-text-field v-model="newUser.password" label="Пароль" type="password" variant="outlined" color="#ff007f" theme="dark" class="text-white"></v-text-field>
          <v-select v-model="newUser.role" :items="['USER', 'ADMIN']" label="Роль" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-select>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer><v-btn color="grey" @click="showUserDialog = false">Отмена</v-btn><v-btn color="#00e5ff" variant="flat" @click="createUser">Создать</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="showBrandDialog" max-width="400">
      <v-card theme="dark" class="admin-card">
        <v-card-title class="text-white mt-2">Новая марка автомобиля</v-card-title>
        <v-card-text class="pt-4">
          <v-text-field v-model="newBrand.name" label="Название" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
          <v-text-field v-model="newBrand.country" label="Страна" variant="outlined" color="#00e5ff" theme="dark" class="text-white"></v-text-field>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer><v-btn color="grey" @click="showBrandDialog = false">Отмена</v-btn><v-btn color="#00e5ff" variant="flat" @click="createBrand">Создать</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.museum-bg { background-color: #0f0f1a; min-height: 100vh; }
.retro-title { text-shadow: 0 0 10px #ff007f; letter-spacing: 2px; }
.admin-table { background-color: rgba(26, 26, 45, 0.9) !important; border: 1px solid #333; }
.admin-card { background-color: #1a1a2d !important; border-color: #00e5ff !important; }
.admin-table th { user-select: text !important; }

:deep(input), :deep(textarea), :deep(.v-select__selection-text) { color: white !important; }
</style>