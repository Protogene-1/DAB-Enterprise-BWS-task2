import React, { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Sales from './pages/Sales'
import Stock from './pages/Stock'
import Reports from './pages/Reports'

export default function App() {
  const [username, setUsername] = useState<string | null>(null)

  const handleLogout = () => setUsername(null)

  if (!username) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={setUsername} />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Login onLogin={setUsername} />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard username={username} onLogout={handleLogout} />} />
      <Route path="/products" element={<Products username={username} onLogout={handleLogout} />} />
      <Route path="/sales" element={<Sales username={username} onLogout={handleLogout} />} />
      <Route path="/stock" element={<Stock username={username} onLogout={handleLogout} />} />
      <Route path="/reports" element={<Reports username={username} onLogout={handleLogout} />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
