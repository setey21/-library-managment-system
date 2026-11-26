import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BookCopy,
  BookOpen,
  Bookmark,
  CircleDollarSign,
  Clock3,
  Plus,
  RotateCcw,
  Tags,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import useLibrary from '../hooks/useLibrary'
import useLibraryStats from '../hooks/useLibraryStats'
import './dashboard.css'

const activityIcon = {
  Borrowing: Clock3,
  Registration: BookOpen,
  Return: RotateCcw,
  Reservation: Bookmark,
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { state } = useLibrary()
  const stats = useLibraryStats()

  const statCards = [
    { label: 'Total books', value: stats.totalBooks, detail: `${stats.totalCopies || 0} total copies`, icon: BookOpen, tone: 'blue' },
    { label: 'Available copies', value: stats.availableCopies, detail: 'Ready to borrow', icon: BookCopy, tone: 'green' },
    { label: 'Borrowed copies', value: stats.borrowedCopies, detail: 'Currently on loan', icon: Clock3, tone: 'amber' },
    { label: 'Registered members', value: stats.totalMembers, detail: `${stats.activeMembers || 0} active members`, icon: Users, tone: 'violet' },
  ]

  const monthlyData = [
    { month: 'Jun', borrowed: 14, returned: 12 },
    { month: 'Jul', borrowed: 19, returned: 16 },
    { month: 'Aug', borrowed: 23, returned: 21 },
    { month: 'Sep', borrowed: 18, returned: 17 },
    { month: 'Oct', borrowed: 28, returned: 24 },
    { month: 'Nov', borrowed: 32, returned: 29 },
  ]

  const categoryData = state.categories.map((category, index) => ({
    name: category.name,
    value: state.books.filter((book) => book.category === category.name).length,
    color: ['#2563eb', '#14b8a6', '#8b5cf6', '#f59e0b', '#ef4444'][index % 5],
  })).filter((item) => item.value > 0)

  const recentBorrowings = stats.recentTransactions || []

  return (
    <div className="dashboard-page">
      <header className="dashboard-heading">
        <div>
          <p className="page-eyebrow">Overview</p>
          <h1>Library dashboard</h1>
          <p>Monitor inventory, circulation, and member activity.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => navigate('/borrowing')}>
          <Plus size={17} />
          <span>New borrowing</span>
        </button>
      </header>

      <section className="stats-grid" aria-label="Library statistics">
        {statCards.map(({ label, value, detail, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
            <div className="stat-content">
              <span>{label}</span>
              <strong>{value ?? 0}</strong>
              <small>{detail}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="alert-grid" aria-label="Library alerts">
        <button className="alert-card" type="button" onClick={() => navigate('/overdue')}>
          <span className="alert-icon red"><AlertTriangle size={18} /></span>
          <span><strong>{stats.overdue || 0}</strong><small>Overdue items</small></span>
          <ArrowRight size={17} />
        </button>
        <button className="alert-card" type="button" onClick={() => navigate('/reservations')}>
          <span className="alert-icon amber"><Bookmark size={18} /></span>
          <span><strong>{stats.pendingReservations || 0}</strong><small>Pending reservations</small></span>
          <ArrowRight size={17} />
        </button>
        <button className="alert-card" type="button" onClick={() => navigate('/categories')}>
          <span className="alert-icon blue"><Tags size={18} /></span>
          <span><strong>{stats.totalCategories || 0}</strong><small>Book categories</small></span>
          <ArrowRight size={17} />
        </button>
      </section>

      <section className="dashboard-grid">
        <article className="data-card circulation-card">
          <header className="card-header">
            <div>
              <h2>Circulation</h2>
              <p>Monthly borrowing and returns</p>
            </div>
            <span className="card-period">Last 6 months</span>
          </header>
          <div className="chart-wrap" aria-label="Monthly borrowing and return chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid vertical={false} stroke="#edf1f5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0' }} />
                <Bar dataKey="borrowed" name="Borrowed" fill="#2563eb" radius={[5, 5, 0, 0]} maxBarSize={22} />
                <Bar dataKey="returned" name="Returned" fill="#14b8a6" radius={[5, 5, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="data-card category-card">
          <header className="card-header">
            <div>
              <h2>Book categories</h2>
              <p>Inventory distribution</p>
            </div>
          </header>
          {categoryData.length ? (
            <div className="pie-layout">
              <div className="pie-wrap" aria-label="Category distribution chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={3}>
                      {categoryData.map((item) => <Cell key={item.name} fill={item.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="category-legend">
                {categoryData.map((item) => (
                  <div key={item.name}><span style={{ background: item.color }} /><span>{item.name}</span><strong>{item.value}</strong></div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-chart">No category data</div>
          )}
        </article>
      </section>

      <section className="dashboard-grid lower-grid">
        <article className="data-card transactions-card">
          <header className="card-header">
            <div>
              <h2>Recent transactions</h2>
              <p>Latest borrowing activity</p>
            </div>
            <button type="button" className="text-button" onClick={() => navigate('/borrowing')}>View all</button>
          </header>
          {recentBorrowings.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Transaction</th><th>Member</th><th>Book</th><th>Status</th></tr></thead>
                <tbody>
                  {recentBorrowings.map((item) => {
                    const member = state.members.find((entry) => entry.id === item.memberId)
                    const book = state.books.find((entry) => entry.id === item.bookId)
                    return (
                      <tr key={item.id}>
                        <td><strong>{item.id}</strong></td>
                        <td>{member?.fullName || 'Unknown member'}</td>
                        <td>{book?.title || 'Unknown book'}</td>
                        <td><span className="status-pill">{item.status}</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state"><Clock3 size={24} /><strong>No transactions yet</strong><span>New borrowing activity will appear here.</span></div>
          )}
        </article>

        <article className="data-card activity-card">
          <header className="card-header">
            <div>
              <h2>Activity timeline</h2>
              <p>Recent system updates</p>
            </div>
          </header>
          <div className="activity-list">
            {state.activities.slice(0, 5).map((activity) => {
              const Icon = activityIcon[activity.type] || CircleDollarSign
              return (
                <div className="activity-item" key={activity.id}>
                  <span className="activity-icon"><Icon size={16} /></span>
                  <div><strong>{activity.description}</strong><small>{new Date(activity.timestamp).toLocaleDateString()}</small></div>
                </div>
              )
            })}
          </div>
        </article>
      </section>
    </div>
  )
}
