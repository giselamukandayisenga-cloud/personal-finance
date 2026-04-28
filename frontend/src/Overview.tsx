import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

type Transaction = {
  id: string
  title: string
  category: string
  type: 'income' | 'expense'
  amount: number
  date: string
  recipient: string
}

type Budget = {
  id: string
  title: string
  category: string
  allocated: number
  spent: number
}

type Pot = {
  id: string
  title: string
  amount: number
  goal: number
}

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

interface OverviewProps {
  transactions: Transaction[]
  budgets: Budget[]
  pots: Pot[]
  bills: RecurringBill[]
}

export default function Overview({ transactions, budgets, pots, bills }: OverviewProps) {
  const navigate = useNavigate()

  const overviewTotals = useMemo(() => {
    const income = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0)
    const expense = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0)
    const balance = income - expense
    const potsTotal = pots.reduce((sum, pot) => sum + pot.amount, 0)
    const budgetsTotal = budgets.reduce((sum, budget) => sum + budget.allocated, 0)
    const billsTotal = bills.reduce((sum, bill) => sum + bill.amount, 0)
    return { income, expense, balance, potsTotal, budgetsTotal, billsTotal }
  }, [transactions, pots, budgets, bills])

  return (
    <section className="overview-grid">
      <div className="overview-card balance-card">
        <div className="card-label">Current Balance</div>
        <div className="card-value">{formatCurrency(overviewTotals.balance)}</div>
      </div>
      <div className="overview-card">
        <div className="card-label">Income</div>
        <div className="card-value positive">{formatCurrency(overviewTotals.income)}</div>
      </div>
      <div className="overview-card">
        <div className="card-label">Expenses</div>
        <div className="card-value negative">{formatCurrency(overviewTotals.expense)}</div>
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2>Pots</h2>
          <button className="link-button" onClick={() => navigate('/pots')}>
            See Details
          </button>
        </div>
        <div className="empty-state">
          <span className="section-highlight">Pots</span>
          <strong>{formatCurrency(overviewTotals.potsTotal)}</strong>
        </div>
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2>Budgets</h2>
          <button className="link-button" onClick={() => navigate('/budgets')}>
            See Details
          </button>
        </div>
        <div className="empty-state secondary">No Data Provided.</div>
      </div>

      <div className="section-card wide-card">
        <div className="section-header">
          <h2>Transactions</h2>
          <button className="link-button" onClick={() => navigate('/transactions')}>
            See Details
          </button>
        </div>
        <div className="empty-state secondary">No Data Provided</div>
      </div>
    </section>
  )
}