import { useState } from 'react'

type Pot = {
  id: string
  title: string
  amount: number
  goal: number
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  })
}

interface PotsProps {
  pots: Pot[]
  setPots: React.Dispatch<React.SetStateAction<Pot[]>>
}

export default function Pots({ pots, setPots }: PotsProps) {
  const [formMode, setFormMode] = useState(false)
  const [editingPot, setEditingPot] = useState<Pot | null>(null)

  const [newPot, setNewPot] = useState<Pot>({
    id: '',
    title: '',
    amount: 0,
    goal: 0,
  })

  const resetForm = () => {
    setNewPot({ id: '', title: '', amount: 0, goal: 0 })
    setEditingPot(null)
  }

  const handleSavePot = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newPot.title || newPot.amount < 0 || newPot.goal <= 0) return

    if (editingPot) {
      // Update existing
      setPots((prev) =>
        prev.map((p) => (p.id === editingPot.id ? { ...newPot, id: editingPot.id } : p))
      )
    } else {
      // Add new
      setPots((prev) => [
        {
          ...newPot,
          id: crypto.randomUUID(),
        },
        ...prev,
      ])
    }
    setFormMode(false)
    resetForm()
  }

  const handleEdit = (pot: Pot) => {
    setEditingPot(pot)
    setNewPot(pot)
    setFormMode(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this pot?')) {
      setPots((prev) => prev.filter((p) => p.id !== id))
    }
  }

  return (
    <section className="page-section">
      <div className="page-actions">
        <button className="primary-button" onClick={() => { resetForm(); setFormMode(true) }}>
          + Add New Pot
        </button>
      </div>

      <div className="table-card">
        {pots.length === 0 ? (
          <div className="empty-results">You don't have a pot account yet.</div>
        ) : (
          <div className="pot-grid">
            {pots.map((pot) => (
              <article key={pot.id} className="pot-card">
                <div className="pot-title">{pot.title}</div>
                <div className="pot-amount">{formatCurrency(pot.amount)}</div>
                <div className="pot-goal">Goal: {formatCurrency(pot.goal)}</div>
                <div className="pot-actions">
                  <button className="action-button edit" onClick={() => handleEdit(pot)}>Edit</button>
                  <button className="action-button delete" onClick={() => handleDelete(pot.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {formMode && (
        <section className="form-panel">
          <div className="form-card">
            <div className="form-header">
              <h2>{editingPot ? 'Edit Pot' : 'Add New Pot'}</h2>
              <button className="close-button" onClick={() => { setFormMode(false); resetForm() }}>
                ×
              </button>
            </div>

            <form onSubmit={handleSavePot}>
              <div className="form-row">
                <label>
                  Pot name
                  <input value={newPot.title} onChange={(event) => setNewPot((prev) => ({ ...prev, title: event.target.value }))} />
                </label>
                <label>
                  Goal amount
                  <input type="number" min="0" step="0.01" value={newPot.goal} onChange={(event) => setNewPot((prev) => ({ ...prev, goal: Number(event.target.value) }))} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Saved amount
                  <input type="number" min="0" step="0.01" value={newPot.amount} onChange={(event) => setNewPot((prev) => ({ ...prev, amount: Number(event.target.value) }))} />
                </label>
              </div>
              <button type="submit" className="primary-button form-submit">
                {editingPot ? 'Update Pot' : 'Save Pot'}
              </button>
            </form>
          </div>
        </section>
      )}
    </section>
  )
}