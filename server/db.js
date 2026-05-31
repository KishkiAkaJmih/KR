const { Sequelize } = require('sequelize');

module.exports = new Sequelize('retro_cars', 'postgres', '1234', {
  host: 'localhost',
  dialect: 'postgres',
  logging: false
});