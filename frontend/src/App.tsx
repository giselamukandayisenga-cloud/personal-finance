import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Login from './Login'
import Signup from './Signup'
import Layout from './Layout'
import Overview from './Overview'
import Transactions from './Transactions'
import Budgets from './Budgets'
import Pots from './Pots'
import Bills from './Bills'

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

function useLocalStorageState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initial
    try {
      const stored = window.localStorage.getItem(key)
      return stored ? (JSON.parse(stored) as T) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state))
    } catch {
      // ignore write failures
    }
  }, [key, state])

  return [state, setState]
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true')

  const [transactions, setTransactions] = useLocalStorageState<Transaction[]>('finance-transactions', [])
  const [budgets, setBudgets] = useLocalStorageState<Budget[]>('finance-budgets', [])
  const [pots, setPots] = useLocalStorageState<Pot[]>('finance-pots', [])
  const [bills, setBills] = useLocalStorageState<RecurringBill[]>('finance-bills', [])

  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true')
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Overview transactions={transactions} budgets={budgets} pots={pots} bills={bills} />} />
        <Route path="/transactions" element={<Transactions transactions={transactions} setTransactions={setTransactions} />} />
        <Route path="/budgets" element={<Budgets budgets={budgets} setBudgets={setBudgets} />} />
        <Route path="/pots" element={<Pots pots={pots} setPots={setPots} />} />
        <Route path="/bills" element={<Bills bills={bills} setBills={setBills} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  )
}

export default App
