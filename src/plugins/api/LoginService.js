import { API_BASE_URL, fetchData } from './apiConfig.js'

class LoginService {

  async authorizationUser(email, password) {
    const data = await fetchData(`${API_BASE_URL}/auth`, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    localStorage.removeItem('user');

    localStorage.setItem('user', JSON.stringify(data));

    return data;
  }

  async getCurrentUser(recordId) {
    return fetchData(`${API_BASE_URL}/users/${recordId}`, {
      method: 'GET'
    });
  }

  logout() {
    localStorage.removeItem('user');
  }

  getUserFromStorage() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
}

export default new LoginService();