import { useContext, useMemo } from 'react'
import { LibraryContext } from '../context/LibraryContext'

export default function useLibraryStats() {
  const context = useContext(LibraryContext)
  const state = context?.state

  return useMemo(() => {
    if (!state) return {}
    const today = new Date()
    const borrowed = state.borrowings.filter((item) => item.status === 'Borrowed')
    const overdue = borrowed.filter((item) => new Date(`${item.dueDate}T23:59:59`) < today)
    const activeMembers = state.members.filter((item) => item.status === 'Active')
    const totalCopies = state.books.reduce((sum, book) => sum + Number(book.totalCopies || 0), 0)
    const availableCopies = state.books.reduce((sum, book) => sum + Number(book.availableCopies || 0), 0)

    return {
      totalBooks: state.books.length,
      totalCopies,
      availableCopies,
      borrowedCopies: Math.max(0, totalCopies - availableCopies),
      totalMembers: state.members.length,
      activeMembers: activeMembers.length,
      overdue: overdue.length,
      pendingReservations: state.reservations.filter((item) => item.status === 'Pending').length,
      totalCategories: state.categories.length,
      recentTransactions: [...state.borrowings].reverse().slice(0, 5),
    }
  }, [state])
}
