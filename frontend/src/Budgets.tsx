import { useMemo, useState } from 'react'

type Budget = {
  id: string
  title: string
  category: string
  allocated: number
  spent: number
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  })
}

interface BudgetsProps {
  budgets: Budget[]
  setBudgets: React.Dispatch<React.SetStateAction<Budget[]>>
}

export default function Budgets({ budgets, setBudgets }: BudgetsProps) {
  const [formMode, setFormMode] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)

  const [newBudget, setNewBudget] = useState<Budget>({
    id: '',
    title: '',
    category: 'General',
    allocated: 0,
    spent: 0,
  })

  const budgetsTotal = useMemo(() => budgets.reduce((sum, budget) => sum + budget.allocated, 0), [budgets])

  const resetForm = () => {
    setNewBudget({ id: '', title: '', category: 'General', allocated: 0, spent: 0 })
    setEditingBudget(null)
  }

  const handleSaveBudget = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newBudget.title || newBudget.allocated <= 0) return

    if (editingBudget) {
      // Update existing
      setBudgets((prev) =>
        prev.map((b) => (b.id === editingBudget.id ? { ...newBudget, id: editingBudget.id } : b))
      )
    } else {
      // Add new
      setBudgets((prev) => [
        {
          ...newBudget,
          id: crypto.randomUUID(),
        },
        ...prev,
      ])
    }
    setFormMode(false)
    resetForm()
  }

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget)
    setNewBudget(budget)
    setFormMode(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      setBudgets((prev) => prev.filter((b) => b.id !== id))
    }
  }

  return (
    <section className="page-section">
      <div className="page-actions">
        <button className="primary-button" onClick={() => { resetForm(); setFormMode(true) }}>
          + Add New Budget
        </button>
      </div>

      <div className="light-panel">
        <div>
          <h3>Total budgets</h3>
          <div className="stat-value">{formatCurrency(budgetsTotal)}</div>
        </div>
      </div>

      <div className="table-card">
        {budgets.length === 0 ? (
          <div className="empty-results">You haven't created a budget yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Allocated</th>
                <th>Spent</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((budget) => (
                <tr key={budget.id}>
                  <td>{budget.title}</td>
                  <td>{budget.category}</td>
                  <td>{formatCurrency(budget.allocated)}</td>
                  <td>{formatCurrency(budget.spent)}</td>
                  <td>
                    <button className="action-button edit" onClick={() => handleEdit(budget)}>Edit</button>
                    <button className="action-button delete" onClick={() => handleDelete(budget.id)}>Delete</button>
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
              <h2>{editingBudget ? 'Edit Budget' : 'Add New Budget'}</h2>
              <button className="close-button" onClick={() => { setFormMode(false); resetForm() }}>
                ×
              </button>
            </div>

            <form onSubmit={handleSaveBudget}>
              <div className="form-row">
                <label>
                  Budget name
                  <input value={newBudget.title} onChange={(event) => setNewBudget((prev) => ({ ...prev, title: event.target.value }))} />
                </label>
                <label>
                  Category
                  <input value={newBudget.category} onChange={(event) => setNewBudget((prev) => ({ ...prev, category: event.target.value }))} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Allocated amount
                  <input type="number" min="0" step="0.01" value={newBudget.allocated} onChange={(event) => setNewBudget((prev) => ({ ...prev, allocated: Number(event.target.value) }))} />
                </label>
                <label>
                  Spent amount
                  <input type="number" min="0" step="0.01" value={newBudget.spent} onChange={(event) => setNewBudget((prev) => ({ ...prev, spent: Number(event.target.value) }))} />
                </label>
              </div>
              <button type="submit" className="primary-button form-submit">
                {editingBudget ? 'Update Budget' : 'Save Budget'}
              </button>
            </form>
          </div>
        </section>
      )}
    </section>
  )
}