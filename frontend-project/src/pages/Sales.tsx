import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { getSales, addSale, getProducts } from '../api'

interface Props { username: string; onLogout: () => void }
interface Sale { id: number; product_name: string; sold_quantity: number; sold_unit_price: string; sold_total_price: string; sales_date: string }

const today = () => new Date().toISOString().slice(0, 10)
const empty = { productName: '', soldQuantity: '', soldUnitPrice: '', soldTotalPrice: '', salesDate: today() }

export default function Sales({ username, onLogout }: Props) {
  const [sales, setSales] = useState<Sale[]>([])
  const [products, setProducts] = useState<string[]>([])
  const [form, setForm] = useState(empty)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    getSales().then(r => setSales(r.data.data)).catch(() => {})
    getProducts().then(r => setProducts(r.data.data.map((p: any) => p.product_name))).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const set = (k: string, v: string) => {
    const updated = { ...form, [k]: v }
    if (k === 'soldQuantity' || k === 'soldUnitPrice') {
      const q = parseFloat(k === 'soldQuantity' ? v : updated.soldQuantity)
      const u = parseFloat(k === 'soldUnitPrice' ? v : updated.soldUnitPrice)
      if (!isNaN(q) && !isNaN(u)) updated.soldTotalPrice = (q * u).toFixed(2)
    }
    setForm(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setMsg(null)
    try {
      await addSale({ productName: form.productName, soldQuantity: parseInt(form.soldQuantity), soldUnitPrice: form.soldUnitPrice, soldTotalPrice: form.soldTotalPrice, salesDate: form.salesDate })
      setMsg({ type: 'success', text: 'Sale recorded successfully!' })
      setForm({ ...empty, salesDate: today() })
      load()
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to record sale' })
    } finally { setLoading(false) }
  }

  return (
    <Layout title="Sales" username={username} onLogout={onLogout}>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-header"><h3>Record New Sale</h3></div>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label>Product</label>
              <select value={form.productName} onChange={e => set('productName', e.target.value)} required>
                <option value="">Select product...</option>
                {products.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Quantity Sold</label>
              <input type="number" min="1" value={form.soldQuantity} onChange={e => set('soldQuantity', e.target.value)} placeholder="0" required />
            </div>
            <div className="form-group">
              <label>Unit Price ($)</label>
              <input type="number" step="0.01" min="0" value={form.soldUnitPrice} onChange={e => set('soldUnitPrice', e.target.value)} placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Total Price ($)</label>
              <input type="number" step="0.01" value={form.soldTotalPrice} onChange={e => set('soldTotalPrice', e.target.value)} placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Sale Date</label>
              <input type="date" value={form.salesDate} onChange={e => set('salesDate', e.target.value)} required />
            </div>
          </div>
          <button className="btn btn-success" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : '+ Record Sale'}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="section-header"><h3>Sales History ({sales.length})</h3></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>#</th><th>Product</th><th>Qty Sold</th><th>Unit Price</th><th>Total Price</th><th>Date</th></tr>
            </thead>
            <tbody>
              {sales.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No sales yet</td></tr>
              )}
              {sales.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td><strong>{s.product_name}</strong></td>
                  <td>{s.sold_quantity}</td>
                  <td>${parseFloat(s.sold_unit_price).toFixed(2)}</td>
                  <td><strong>${parseFloat(s.sold_total_price).toFixed(2)}</strong></td>
                  <td><span className="badge badge-green">{s.sales_date?.slice(0, 10)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
