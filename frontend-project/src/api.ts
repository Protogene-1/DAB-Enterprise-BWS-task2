import axios from 'axios'

const api = axios.create({ baseURL: '/api', withCredentials: true })

export const login = (username: string, password: string) =>
  api.post('/auth/login', { username, password })

export const register = (username: string, password: string) =>
  api.post('/auth/register', { username, password })

export const logout = () => api.post('/auth/logout')

export const getProducts = () => api.get('/products')
export const addProduct = (data: object) => api.post('/products', data)

export const getSales = () => api.get('/sales')
export const addSale = (data: object) => api.post('/sales', data)

export const getStock = () => api.get('/stock')
export const updateStock = (productName: string, data: object) =>
  api.put(`/stock/${encodeURIComponent(productName)}`, data)
export const deleteStock = (productName: string) =>
  api.delete(`/stock/${encodeURIComponent(productName)}`)

export const getDailySalesReport = (date: string) =>
  api.get('/reports/sales/daily', { params: { date } })
export const getDailyStockReport = (date: string) =>
  api.get('/reports/stock/daily', { params: { date } })

export default api
