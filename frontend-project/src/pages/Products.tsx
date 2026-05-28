import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { getProducts, addProduct } from '../api'

interface Props { username: string; onLogout: () => void }
interface Product { product_name: string; category: string; quantity: number; unit_price: string; total_price: string }

const empty = { productName: '', category: '', quantity: '', unitPrice: '', totalPrice: '' }

export default function Products({ username, onLogout }: Props) {
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState(empty)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const load = () => getProducts().then(r => setProducts(r.data.data)).catch(() => {})

  useEffect(() => { load() }, [])

  const set = (k: string, v: string) => {
    const updated = { ...form, [k]: v }
    if (k === 'quantity' || k === 'unitPrice') {
      const q = parseFloat(k === 'quantity' ? v : updated.quantity)
      const u = parseFloat(k === 'unitPrice' ? v : updated.unitPrice)
      if (!isNaN(q) && !isNaN(u)) updated.totalPrice = (q * u).toFixed(2)
    }
    setForm(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setMsg(null)
    try {
      await addProduct({ productName: form.productName, category: form.category, quantity: parseInt(form.quantity), unitPrice: form.unitPrice, totalPrice: form.totalPrice })
      setMsg({ type: 'success', text: 'Product added successfully!' })
      setForm(empty)
      load()
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to add product' })
    } finally { setLoading(false) }
  }

  return (
    <Layout title="Products" username={username} onLogout={onLogout}>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-header"><h3>Add New Product</h3></div>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label>Product Name</label>
              <input value={form.productName} onChange={e => set('productName', e.target.value)} placeholder="e.g. Laptop" required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <input value={form.category} onChange={e => set('category', e.target.value)} placeholder="e.g. Electronics" required />
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" min="0" value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="0" required />
            </div>
            <div className="form-group">
              <label>Unit Price ($)</label>
              <input type="number" step="0.01" min="0" value={form.unitPrice} onChange={e => set('unitPrice', e.target.value)} placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Total Price ($)</label>
              <input type="number" step="0.01" value={form.totalPrice} onChange={e => set('totalPrice', e.target.value)} placeholder="0.00" required />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : '+ Add Product'}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="section-header"><h3>Product List ({products.length})</h3></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Product Name</th><th>Category</th><th>Quantity</th><th>Unit Price</th><th>Total Price</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No products yet</td></tr>
              )}
              {products.map((p, i) => (
                <tr key={p.product_name}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td><strong>{p.product_name}</strong></td>
                  <td><span className="badge badge-blue">{p.category}</span></td>
                  <td>{p.quantity}</td>
                  <td>${parseFloat(p.unit_price).toFixed(2)}</td>
                  <td><strong>${parseFloat(p.total_price).toFixed(2)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
