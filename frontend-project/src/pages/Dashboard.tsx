import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { getProducts, getSales, getStock } from '../api'

interface Props { username: string; onLogout: () => void }

export default function Dashboard({ username, onLogout }: Props) {
  const [stats, setStats] = useState({ products: 0, sales: 0, stock: 0, revenue: 0 })

  useEffect(() => {
    Promise.all([getProducts(), getSales(), getStock()]).then(([p, s, st]) => {
      const revenue = s.data.data.reduce((sum: number, r: any) => sum + parseFloat(r.sold_total_price), 0)
      setStats({ products: p.data.data.length, sales: s.data.data.length, stock: st.data.data.length, revenue })
    }).catch(() => {})
  }, [])

  const cards = [
    { label: 'Total Products', value: stats.products, icon: '📦', cls: 'purple' },
    { label: 'Total Sales', value: stats.sales, icon: '🛒', cls: 'green' },
    { label: 'Stock Items', value: stats.stock, icon: '🏭', cls: 'blue' },
    { label: 'Total Revenue', value: `$${stats.revenue.toLocaleString('en', { minimumFractionDigits: 2 })}`, icon: '💰', cls: 'orange' },
  ]

  return (
    <Layout title="Dashboard" username={username} onLogout={onLogout}>
      <div className="stat-grid">
        {cards.map(c => (
          <div className="stat-card" key={c.label}>
            <div className={`stat-icon ${c.cls}`}>{c.icon}</div>
            <div>
              <div className="stat-label">{c.label}</div>
              <div className="stat-value">{c.value}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', lineHeight: 1.7 }}>
          Welcome back, <strong>{username}</strong>! Use the sidebar to manage products, record sales, monitor stock levels, and generate daily reports.
        </p>
      </div>
    </Layout>
  )
}
