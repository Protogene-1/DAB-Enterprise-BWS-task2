import React, { useState } from 'react'
import Layout from '../components/Layout'
import { getDailySalesReport, getDailyStockReport } from '../api'

interface Props { username: string; onLogout: () => void }

const today = () => new Date().toISOString().slice(0, 10)

export default function Reports({ username, onLogout }: Props) {
  const [date, setDate] = useState(today())
  const [salesData, setSalesData] = useState<any[]>([])
  const [stockData, setStockData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    setLoading(true); setError(''); setLoaded(false)
    try {
      const [s, st] = await Promise.all([getDailySalesReport(date), getDailyStockReport(date)])
      setSalesData(s.data.data.rows)
      setStockData(st.data.data.rows)
      setLoaded(true)
    } catch {
      setError('Failed to generate reports')
    } finally { setLoading(false) }
  }

  const totalRevenue = salesData.reduce((sum, r) => sum + parseFloat(r.total_sold_total_price || 0), 0)

  return (
    <Layout title="Reports" username={username} onLogout={onLogout}>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-header"><h3>Generate Daily Report</h3></div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, maxWidth: 240 }}>
            <label>Select Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={generate} disabled={loading}>
            {loading ? <span className="spinner" /> : '📊 Generate Report'}
          </button>
        </div>
        {error && <div className="alert alert-error" style={{ marginTop: 16 }}>{error}</div>}
      </div>

      {loaded && (
        <>
          {/* Sales Report */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="section-header">
              <h3>📈 Daily Sales Report — {date}</h3>
              <span className="badge badge-green">Revenue: ${totalRevenue.toFixed(2)}</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>#</th><th>Product</th><th>Category</th><th>Qty Sold</th><th>Total Revenue</th></tr>
                </thead>
                <tbody>
                  {salesData.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No sales on this date</td></tr>
                  )}
                  {salesData.map((r, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td><strong>{r.product_name}</strong></td>
                      <td><span className="badge badge-blue">{r.category}</span></td>
                      <td>{r.total_sold_quantity}</td>
                      <td><strong>${parseFloat(r.total_sold_total_price).toFixed(2)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stock Report */}
          <div className="card">
            <div className="section-header"><h3>🏭 Daily Stock Report — {date}</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>#</th><th>Product</th><th>Stored Qty</th><th>Sold (up to date)</th><th>Remaining</th></tr>
                </thead>
                <tbody>
                  {stockData.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No stock data</td></tr>
                  )}
                  {stockData.map((r, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td><strong>{r.product_name}</strong></td>
                      <td>{r.stored_quantity}</td>
                      <td>{r.sold_quantity_up_to_date}</td>
                      <td>
                        <span className={`badge ${r.remaining_quantity > 10 ? 'badge-green' : r.remaining_quantity > 0 ? 'badge-blue' : 'badge-red'}`}>
                          {r.remaining_quantity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
