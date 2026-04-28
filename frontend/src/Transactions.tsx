import { useMemo, useState } from 'react'

type Transaction = {
  id: string
  title: string
  category: string
  type: 'income' | 'expense'
  amount: number
  date: string
  recipient: string
}

const transactionCategories = [
  'All Transactions',
  'Income',
  'Expenses',
  'Food',
  'Shopping',
  'Travel',
  'Bills',
  'Salary',
  'Other',
]

const sortOptions = ['Latest', 'Oldest', 'Amount: High to Low', 'Amount: Low to High']

function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  })
}

interface TransactionsProps {
  transactions: Transaction[]
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>
}

export default function Transactions({ transactions, setTransactions }: TransactionsProps) {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState(transactionCategories[0])
  const [sortBy, setSortBy] = useState(sortOptions[0])
  const [formMode, setFormMode] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

  const [newTransaction, setNewTransaction] = useState<Transaction>({
    id: '',
    title: '',
    category: 'Other',
    type: 'expense',
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    recipient: '',
  })

  const filteredTransactions = useMemo(() => {
    let list = [...transactions]

    if (search) {
      const query = search.toLowerCase()
      list = list.filter(
        (tx) =>
          tx.title.toLowerCase().includes(query) ||
          tx.recipient.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query),
      )
    }

    if (filterCategory !== 'All Transactions') {
      list = list.filter((tx) => tx.category === filterCategory || tx.type === filterCategory.toLowerCase())
    }

    list.sort((a, b) => {
      if (sortBy === 'Oldest') return a.date.localeCompare(b.date)
      if (sortBy === 'Amount: High to Low') return b.amount - a.amount
      if (sortBy === 'Amount: Low to High') return a.amount - b.amount
      return b.date.localeCompare(a.date)
    })

    return list
  }, [transactions, search, filterCategory, sortBy])

  const resetForm = () => {
    setNewTransaction({
      id: '',
      title: '',
      category: 'Other',
      type: 'expense',
      amount: 0,
      date: new Date().toISOString().slice(0, 10),
      recipient: '',
    })
    setEditingTransaction(null)
  }

  const handleSaveTransaction = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newTransaction.title || !newTransaction.recipient || newTransaction.amount <= 0) return

    if (editingTransaction) {
      // Update existing
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === editingTransaction.id ? { ...newTransaction, id: editingTransaction.id } : tx))
      )
    } else {
      // Add new
      setTransactions((prev) => [
        {
          ...newTransaction,
          id: crypto.randomUUID(),
        },
        ...prev,
      ])
    }
    setFormMode(false)
    resetForm()
  }

  const handleEdit = (tx: Transaction) => {
    setEditingTransaction(tx)
    setNewTransaction(tx)
    setFormMode(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id))
    }
  }

  return (
    <section className="page-section">
      <div className="page-actions">
        <button className="primary-button" onClick={() => { resetForm(); setFormMode(true) }}>
          + Add New Transaction
        </button>
      </div>

      <div className="table-toolbar">
        <input
          className="search-input"
          placeholder="Search transaction"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="toolbar-filters">
          <label>
            Sort by
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {sortOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label>
            Filter by Category
            <select value={filterCategory} onChange={(event) => setFilterCategory(event.target.value)}>
              {transactionCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="table-card">
        {filteredTransactions.length === 0 ? (
          <div className="empty-results">No results.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Recipient / Sender</th>
                <th>Category</th>
                <th>Transaction Date</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td>
                    <div className="table-title">{tx.title}</div>
                    <div className="table-subtitle">{tx.recipient}</div>
                  </td>
                  <td>{tx.category}</td>
                  <td>{tx.date}</td>
                  <td className={tx.type === 'income' ? 'positive' : 'negative'}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                  <td>
                    <button className="action-button edit" onClick={() => handleEdit(tx)}>Edit</button>
                    <button className="action-button delete" onClick={() => handleDelete(tx.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="pagination-row">
          <button disabled className="page-button">
            ◀ Prev
          </button>
          <button disabled className="page-button">
            Next ▶
          </button>
        </div>
      </div>

      {formMode && (
        <section className="form-panel">
          <div className="form-card">
            <div className="form-header">
              <h2>{editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}</h2>
              <button className="close-button" onClick={() => { setFormMode(false); resetForm() }}>
                ×
              </button>
            </div>

            <form onSubmit={handleSaveTransaction}>
              <div className="form-row">
                <label>
                  Title
                  <input value={newTransaction.title} onChange={(event) => setNewTransaction((prev) => ({ ...prev, title: event.target.value }))} />
                </label>
                <label>
                  Recipient
                  <input value={newTransaction.recipient} onChange={(event) => setNewTransaction((prev) => ({ ...prev, recipient: event.target.value }))} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Amount
                  <input type="number" min="0" step="0.01" value={newTransaction.amount} onChange={(event) => setNewTransaction((prev) => ({ ...prev, amount: Number(event.target.value) }))} />
                </label>
                <label>
                  Date
                  <input type="date" value={newTransaction.date} onChange={(event) => setNewTransaction((prev) => ({ ...prev, date: event.target.value }))} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Category
                  <input value={newTransaction.category} onChange={(event) => setNewTransaction((prev) => ({ ...prev, category: event.target.value }))} />
                </label>
                <label>
                  Type
                  <select value={newTransaction.type} onChange={(event) => setNewTransaction((prev) => ({ ...prev, type: event.target.value as 'income' | 'expense' }))}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </label>
              </div>
              <button type="submit" className="primary-button form-submit">
                {editingTransaction ? 'Update Transaction' : 'Save Transaction'}
              </button>
            </form>
          </div>
        </section>
      )}
    </section>
  )
}