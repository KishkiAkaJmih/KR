import { API_BASE_URL, fetchData } from './apiConfig.js'

class TableService {
  async getAllCars() { return fetchData(`${API_BASE_URL}/cars`, { method: 'GET' }) }
  async getCarById(id) { return fetchData(`${API_BASE_URL}/cars/${id}`, { method: 'GET' }) }
  async createCar(data) { return fetchData(`${API_BASE_URL}/cars`, { method: 'POST', body: JSON.stringify(data) }) }
  async updateCar(id, data) { return fetchData(`${API_BASE_URL}/cars/${id}`, { method: 'PUT', body: JSON.stringify(data) }) }
  async deleteCar(id) { return fetchData(`${API_BASE_URL}/cars/${id}`, { method: 'DELETE' }) }
  async getAllBrands() { return fetchData(`${API_BASE_URL}/brands`, { method: 'GET' }) }
  async createBrand(data) { return fetchData(`${API_BASE_URL}/brands`, { method: 'POST', body: JSON.stringify(data) }) }
  async getAllUsers() { return fetchData(`${API_BASE_URL}/users`, { method: 'GET' }) }
  async createUser(data) { return fetchData(`${API_BASE_URL}/users`, { method: 'POST', body: JSON.stringify(data) }) }
  async deleteRecord(id) { return fetchData(`${API_BASE_URL}/users/${id}`, { method: 'DELETE' }) }
  async updateRecord(id, data) { return fetchData(`${API_BASE_URL}/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }) }
  async addToGarage(userId, carId) { return fetchData(`${API_BASE_URL}/garage`, { method: 'POST', body: JSON.stringify({ userId, carId }) }) }
  async removeFromGarage(userId, carId) { return fetchData(`${API_BASE_URL}/garage`, { method: 'DELETE', body: JSON.stringify({ userId, carId }) }) }
  async addToGarage(userId, carId) { return fetchData(`${API_BASE_URL}/garage`, { method: 'POST', body: JSON.stringify({ userId, carId }) }) 
  }
}

export default new TableService()