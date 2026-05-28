import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { getStock, updateStock, deleteStock } from '../api'

interface Props { username: string; onLogout: () => void }
interface StockRow { product_name: string; available_quantity: number; sold_quantity: number; remaining_quantity: number; updated_at: string }

export default function Stock({ username, onLogout }: Props) {
  const [stock, setStock] = useState<StockRow[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [editVals, setEditVals] = useState({ availableQuantity: 0, soldQuantity: 0, remainingQuantity: 0 })
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const load = () => getStock().then(r => setStock(r.data.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const startEdit = (row: StockRow) => {
    setEditing(row.product_name)
    setEditVals({ availableQuantity: row.available_quantity, soldQuantity: row.sold_quantity, remainingQuantity: row.remaining_quantity })
  }

  const saveEdit = async (productName: string) => {
    try {
      await updateStock(productName, editVals)
      setMsg({ type: 'success', text: 'Stock updated!' })
      setEditing(null)
      load()
    } catch { setMsg({ type: 'error', text: 'Update failed' }) }
  }

  const handleDelete = async (productName: string) => {
    if (!confirm(`Delete stock for "${productName}"?`)) return
    try {
      await deleteStock(productName)
      setMsg({ type: 'success', text: 'Stock deleted!' })
      load()
    } catch { setMsg({ type: 'error', text: 'Delete failed' }) }
  }

  return (
    <Layout title="Stock" username={username} onLogout={onLogout}>
      <div className="card">
        <div className="section-header"><h3>Stock Status ({stock.length})</h3></div>
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Available</th><th>Sold</th><th>Remaining</th><th>Updated</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {stock.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No stock data</td></tr>
              )}
              {stock.map(row => (
                <tr key={row.product_name}>
                  <td><strong>{row.product_name}</strong></td>
                  {editing === row.product_name ? (
                    <>
                      <td><input type="number" className="form-group input" style={{ width: 80, padding: '4px 8px', border: '1.5px solid var(--border)', borderRadius: 6 }} value={editVals.availableQuantity} onChange={e => setEditVals(v => ({ ...v, availableQuantity: +e.target.value }))} /></td>
                      <td><input type="number" className="form-group input" style={{ width: 80, padding: '4px 8px', border: '1.5px solid var(--border)', borderRadius: 6 }} value={editVals.soldQuantity} onChange={e => setEditVals(v => ({ ...v, soldQuantity: +e.target.value }))} /></td>
                      <td><input type="number" className="form-group input" style={{ width: 80, padding: '4px 8px', border: '1.5px solid var(--border)', borderRadius: 6 }} value={editVals.remainingQuantity} onChange={e => setEditVals(v => ({ ...v, remainingQuantity: +e.target.value }))} /></td>
                    </>
                  ) : (
                    <>
                      <td>{row.available_quantity}</td>
                      <td>{row.sold_quantity}</td>
                      <td>
                        <span className={`badge ${row.remaining_quantity > 10 ? 'badge-green' : row.remaining_quantity > 0 ? 'badge-blue' : 'badge-red'}`}>
                          {row.remaining_quantity}
                        </span>
                      </td>
                    </>
                  )}
                  <td style={{ color: 'var(--text-muted)', fontSize: '.8rem' }}>{row.updated_at?.slice(0, 10)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {editing === row.product_name ? (
                        <>
                          <button className="btn btn-success btn-sm" onClick={() => saveEdit(row.product_name)}>Save</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => startEdit(row)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(row.product_name)}>Delete</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
