<script setup>
import { computed, ref } from "vue";
import loginService from "../../plugins/api/LoginService.js";
import tableService from "../../plugins/api/TableService.js"; // Нам понадобится для создания пользователя

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

// 'login' - вкладка входа, 'register' - вкладка регистрации
const activeTab = ref('login') 

const email = ref('')
const password = ref('')
const name = ref('')    
const surname = ref('') 

const emit = defineEmits(['update:modelValue', 'login-success'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const close = () => {
  dialogVisible.value = false;
  // Очищаем форму, чтобы при следующем открытии она была пустой
  setTimeout(() => {
    email.value = '';
    password.value = '';
    name.value = '';
    surname.value = '';
    activeTab.value = 'login';
  }, 200); // Небольшая задержка, чтобы текст исчез после закрытия анимации
}

// === ФУНКЦИЯ АВТОРИЗАЦИИ ===
const signIn = () => {
  if (email.value === '' || password.value === '') {
    return alert("Не заполнены обязательные поля!")
  }
  
  loginService.authorizationUser(email.value, password.value)
    .then((response) => {
      emit('login-success', response); // Сообщаем NavBar, что всё ок
      close(); // Закрываем окно
    })
    .catch((error) => {
      console.error("Ошибка авторизации:", error);
      alert("Неверный логин или пароль!");
    })
}

// === НАСТОЯЩАЯ РЕГИСТРАЦИЯ ===
const registerUser = async () => {
  if (email.value === '' || password.value === '' || name.value === '' || surname.value === '') {
    return alert("Заполните все поля для регистрации!");
  }

  try {
    const newUserData = {
      email: email.value,
      password: password.value,
      name: name.value,
      surname: surname.value,
      role: 'USER' // По умолчанию даем права обычного пользователя
    };

    // 1. Создаем нового пользователя в базе
    await tableService.createUser(newUserData);
    
    alert("Регистрация прошла успешно! Выполняем вход...");
    
    // 2. Сразу после регистрации автоматически логиним его
    signIn();

  } catch (error) {
    console.error("Ошибка при регистрации:", error);
    alert("Ошибка при регистрации. Возможно, пользователь с таким Email уже существует!");
  }
}
</script>

<template>
  <v-dialog v-model="dialogVisible" persistent max-width="500">
    <v-card theme="dark" style="background-color: #1a1a2d; border: 1px solid #00e5ff;">
      
      <v-tabs v-model="activeTab" color="#ff007f" grow>
        <v-tab value="login" class="text-none font-weight-bold">Войти</v-tab>
        <v-tab value="register" class="text-none font-weight-bold">Регистрация</v-tab>
      </v-tabs>
      
      <v-divider color="#00e5ff"></v-divider>
      
      <v-card-text class="pt-6">
        <div v-if="activeTab === 'register'">
          <v-text-field variant="outlined" label="Имя" v-model="name" color="#00e5ff"></v-text-field>
          <v-text-field variant="outlined" label="Фамилия" v-model="surname" color="#00e5ff"></v-text-field>
        </div>

        <v-text-field variant="outlined" label="Email" v-model="email" color="#00e5ff"></v-text-field>
        <v-text-field variant="outlined" type="password" label="Пароль" v-model="password" color="#00e5ff"></v-text-field>
      </v-card-text>
      
      <v-card-actions class="pb-4 pr-4">
        <v-spacer></v-spacer>
        <v-btn @click="close" color="grey" variant="text">Отмена</v-btn>
        
        <v-btn 
          v-if="activeTab === 'login'" 
          @click="signIn" 
          color="#00e5ff" 
          variant="flat"
          class="font-weight-bold"
        >Войти</v-btn>
        
        <v-btn 
          v-if="activeTab === 'register'" 
          @click="registerUser" 
          color="#ff007f" 
          variant="flat"
          class="font-weight-bold"
        >Зарегистрироваться</v-btn>
      </v-card-actions>
      
    </v-card>
  </v-dialog>
</template>