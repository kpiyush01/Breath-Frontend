import axios from 'axios';

const api = axios.create({
  baseURL: 'https://breathe-backend-o4pw.onrender.com/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

export default api;
