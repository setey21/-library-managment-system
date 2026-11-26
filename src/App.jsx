import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ModulePage from './pages/ModulePage'
import Dashboard from './pages/Dashboard'
import Books from './pages/Books'
import BookDiscovery from './pages/BookDiscovery'
import Categories from './pages/Categories'
import Members from './pages/Members'
import Borrowing from './pages/Borrowing'
import Returns from './pages/Returns'
import Reservations from './pages/Reservations'
import Overdue from './pages/Overdue'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import { LibraryProvider } from './context/LibraryContext'
import './styles/variables.css'
import './styles/global.css'
import './styles/responsive.css'

function App() {
  return (
    <LibraryProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/books" element={<Books />} />
          <Route path="/books/discover" element={<BookDiscovery />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/members" element={<Members />} />
          <Route path="/borrowing" element={<Borrowing />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/reservations" element={<Reservations />} />
          <Route path="/overdue" element={<Overdue />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<ModulePage title="Page Not Found" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LibraryProvider>
  )
}

export default App
