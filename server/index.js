const expressApp = require('express');
const corsMiddleware = require('cors');
const sequelize = require('./db');
const { Brand, Car, CarImage, User } = require('./models');

const server = expressApp();
server.use(corsMiddleware());
server.use(expressApp.json());

server.post('/api/auth', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email, password } });
    if (!user) return res.status(401).json({ error: 'Неверный логин/пароль' });
    res.json({ info: 'Успех', recordId: user.id, name: user.name, surname: user.surname, role: user.role });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка БД' });
  }
});

server.post('/api/register', async (req, res) => {
  try {
    const { name, surname, email, password } = req.body;
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }

    const user = await User.create({
      name,
      surname,
      email,
      password,
      role: 'user' 
    });

    res.status(201).json({ message: 'Регистрация успешна', userId: user.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});

server.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { include: ['garage'] });
    if (!user) return res.status(404).json({ error: 'Не найден' });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка БД' });
  }
});

server.post('/api/garage', async (req, res) => {
  try {
    const { userId, carId } = req.body;
    
    const user = await User.findByPk(userId);
    const car = await Car.findByPk(carId);
    
    if (!user || !car) {
      return res.status(404).json({ error: 'Пользователь или автомобиль не найдены' });
    }

    await user.addGarage(car); 
    res.json({ message: 'Машина добавлена в гараж!' });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка БД' });
  }
});

server.delete('/api/garage', async (req, res) => {
  try {
    const { userId, carId } = req.body;
    const user = await User.findByPk(userId);
    const car = await Car.findByPk(carId);

    if (!user || !car) {
      return res.status(404).json({ error: 'Пользователь или автомобиль не найдены' });
    }

    await user.removeGarage(car); 
    res.json({ message: 'Машина удалена из избранного!' });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка БД при удалении из избранного' });
  }
});
server.get('/api/cars', async (req, res) => {
  try {
    const cars = await Car.findAll({ include: [Brand] });
    res.json(cars);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка при получении списка авто' });
  }
});

server.get('/api/cars/:id', async (req, res) => {
  try {
    const car = await Car.findByPk(req.params.id, { include: [Brand, { model: CarImage, as: 'gallery' }] });
    if (!car) return res.status(404).json({ message: 'Машина не найдена' });
    res.json(car);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка при получении авто' });
  }
});

server.get('/api/users', async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка БД' });
  }
});

server.post('/api/users', async (req, res) => {
  try {
    const existingUser = await User.findOne({ where: { email: req.body.email } });
    
    if (existingUser) {
      return res.status(400).json({ message: 'Такой email уже существует' });
    }
    const user = await User.create(req.body);
    res.json(user);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка создания пользователя' });
  }
});

server.delete('/api/users/:id', async (req, res) => {
  try {
    await User.destroy({ where: { id: req.params.id } });
    res.json({ message: "Удален" });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка удаления пользователя' });
  }
});

server.put('/api/users/:id', async (req, res) => {
  try {
    const { name, surname, password } = req.body;
    
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    const updateData = { name, surname };
    if (password && password.trim() !== '') {
      updateData.password = password;
    }
    
    await user.update(updateData);
    res.json({ message: "Данные успешно обновлены!", user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Ошибка обновления пользователя" });
  }
});

server.get('/api/brands', async (req, res) => {
  try {
    const brands = await Brand.findAll();
    res.json(brands);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка БД' });
  }
});

server.post('/api/brands', async (req, res) => {
  try {
    const { name, country } = req.body;
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      return res.status(400).json({ message: "Такая марка уже существует!" });
    }
    const newBrand = await Brand.create({ name, country });
    res.json(newBrand);
  } catch (e) {
    res.status(500).json({ message: "Ошибка создания бренда" });
  }
});

server.post('/api/cars', async (req, res) => {
  try {
    const { brandId, modelName, year, desc, fullDesc, image, engine, power, speed, gallery } = req.body;
    const car = await Car.create({ brandId, modelName, year, desc, fullDesc, image, engine, power, speed });

    if (gallery && gallery.length > 0) {
      const galleryData = gallery.map(url => ({ carId: car.id, url: url }));
      await CarImage.bulkCreate(galleryData);
    }
    res.json(car);
  } catch (e) {
    res.status(500).json({ message: "Ошибка создания авто" });
  }
});

server.put('/api/cars/:id', async (req, res) => {
  try {
    const { brandId, modelName, year, desc, fullDesc, image, engine, power, speed, gallery } = req.body;
    
    const car = await Car.findByPk(req.params.id);
    if (!car) return res.status(404).json({ message: "Авто не найдено" });

    await car.update({ brandId, modelName, year, desc, fullDesc, image, engine, power, speed });

    if (gallery !== undefined) {
      await CarImage.destroy({ where: { carId: car.id } }); 
      if (gallery.length > 0) {
        const galleryData = gallery.map(url => ({ carId: car.id, url: url }));
        await CarImage.bulkCreate(galleryData);
      }
    }
    res.json(car);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Ошибка обновления авто" });
  }
});

server.delete('/api/cars/:id', async (req, res) => {
  try {
    await Car.destroy({ where: { id: req.params.id } });
    res.json({ message: "Автомобиль удален" });
  } catch (e) {
    res.status(500).json({ message: "Ошибка удаления авто" });
  }
});

const startServer = async () => {
  try {
    await sequelize.authenticate(); 
    await sequelize.sync({ alter: true });         
    
    server.listen(3000, () => console.log('=== БЭКЕНД ЗАПУЩЕН НА ПОРТУ 3000 ==='));
  } catch (e) {
    console.log('!!! ОШИБКА ЗАПУСКА СЕРВЕРА !!!', e);
  }
}

startServer();