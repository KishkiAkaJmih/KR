const sequelize = require('./db');
const { DataTypes } = require('sequelize');

const Brand = sequelize.define('brand', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false }, 
  country: { type: DataTypes.STRING }                 
});

const Car = sequelize.define('car', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  modelName: { type: DataTypes.STRING, allowNull: false }, 
  year: { type: DataTypes.STRING },
  desc: { type: DataTypes.TEXT },
  fullDesc: { type: DataTypes.TEXT },
  image: { type: DataTypes.STRING }, 
  engine: { type: DataTypes.STRING },
  power: { type: DataTypes.STRING },
  speed: { type: DataTypes.STRING }
});

const CarImage = sequelize.define('car_image', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  url: { type: DataTypes.STRING, allowNull: false }
});

const User = sequelize.define('user', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING },
  surname: { type: DataTypes.STRING },
  role: { type: DataTypes.STRING, defaultValue: 'USER' } 
});

Brand.hasMany(Car);
Car.belongsTo(Brand);

Car.hasMany(CarImage, { as: 'gallery' });
CarImage.belongsTo(Car);

User.belongsToMany(Car, { through: 'garage_items', as: 'garage' });
Car.belongsToMany(User, { through: 'garage_items' });

module.exports = { Brand, Car, CarImage, User };