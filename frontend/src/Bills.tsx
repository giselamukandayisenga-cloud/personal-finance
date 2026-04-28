import { useMemo, useState } from 'react'

type RecurringBill = {
  id: string
  title: string
  dueDate: string
  amount: number
  frequency: string
  status: 'Upcoming' | 'Paid' | 'Overdue'
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  })
}

interface BillsProps {
  bills: RecurringBill[]
  setBills: React.Dispatch<React.SetStateAction<RecurringBill[]>>
}

export default function Bills({ bills, setBills }: BillsProps) {
  const [formMode, setFormMode] = useState(false)
  const [editingBill, setEditingBill] = useState<RecurringBill | null>(null)

  const [newBill, setNewBill] = useState<RecurringBill>({
    id: '',
    title: '',
    dueDate: new Date().toISOString().slice(0, 10),
    amount: 0,
    frequency: 'Monthly',
    status: 'Upcoming',
  })

  const billsTotal = useMemo(() => bills.reduce((sum, bill) => sum + bill.amount, 0), [bills])

  const resetForm = () => {
    setNewBill({
      id: '',
      title: '',
      dueDate: new Date().toISOString().slice(0, 10),
      amount: 0,
      frequency: 'Monthly',
      status: 'Upcoming',
    })
    setEditingBill(null)
  }
  const handleSaveBill = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newBill.title || newBill.amount <= 0) return

    if (editingBill) {
      // Update existing
      setBills((prev) =>
        prev.map((b) => (b.id === editingBill.id ? { ...newBill, id: editingBill.id } : b))
      )
    } else {
      // Add new
      setBills((prev) => [
        {
          ...newBill,
          id: crypto.randomUUID(),
        },
        ...prev,
      ])
    }
    setFormMode(false)
    resetForm()
  }

  const handleEdit = (bill: RecurringBill) => {
    setEditingBill(bill)
    setNewBill(bill)
    setFormMode(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      setBills((prev) => prev.filter((b) => b.id !== id))
    }
  }

  return (
    <section className="page-section bills-section">
      <div className="page-actions">
        <button className="primary-button" onClick={() => { resetForm(); setFormMode(true) }}>
          + Add New Bill
        </button>
      </div>

      <div className="summary-panel">
        <div className="bill-card total-bills">
          <div className="icon-box">📄</div>
          <div>
            <div className="card-label">Total bills</div>
            <div className="card-value">{formatCurrency(billsTotal)}</div>
          </div>
        </div>
        <div className="bill-summary">
          <div className="summary-row">
            <span>Paid bills</span>
            <strong>{formatCurrency(0)}</strong>
          </div>
          <div className="summary-row">
            <span>Total Upcoming</span>
            <strong>{formatCurrency(billsTotal)}</strong>
          </div>
          <div className="summary-row overdue">
            <span>Due Soon</span>
            <strong>{formatCurrency(0)}</strong>
          </div>
        </div>
      </div>

      <div className="table-card">
        {bills.length === 0 ? (
          <div className="empty-results">No results.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Bill Title</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Frequency</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.id}>
                  <td>{bill.title}</td>
                  <td>{bill.dueDate}</td>
                  <td>{formatCurrency(bill.amount)}</td>
                  <td>{bill.frequency}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="action-button edit" onClick={() => handleEdit(bill)}>Edit</button>
                      <button className="action-button delete" onClick={() => handleDelete(bill.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {formMode && (
        <section className="form-panel">
          <div className="form-card">
            <div className="form-header">
              <h2>{editingBill ? 'Edit Bill' : 'Add New Recurring Bill'}</h2>
              <button className="close-button" onClick={() => setFormMode(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSaveBill}>
              <div className="form-row">
                <label>
                  Bill title
                  <input value={newBill.title} onChange={(event) => setNewBill((prev) => ({ ...prev, title: event.target.value }))} />
                </label>
                <label>
                  Frequency
                  <select value={newBill.frequency} onChange={(event) => setNewBill((prev) => ({ ...prev, frequency: event.target.value }))}>
                    <option value="Monthly">Monthly</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Annual">Annual</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label>
                  Due date
                  <input type="date" value={newBill.dueDate} onChange={(event) => setNewBill((prev) => ({ ...prev, dueDate: event.target.value }))} />
                </label>
                <label>
                  Amount
                  <input type="number" min="0" step="0.01" value={newBill.amount} onChange={(event) => setNewBill((prev) => ({ ...prev, amount: Number(event.target.value) }))} />
                </label>
              </div>
              <button type="submit" className="primary-button form-submit">
                Save Bill
              </button>
            </form>
          </div>
        </section>
      )}
    </section>
  )
}