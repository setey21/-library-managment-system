export const initialData = {
  books: [
    { id: 'BOOK-1001', isbn: '9780143127741', title: 'The Goldfinch', author: 'Donna Tartt', publisher: 'Little, Brown', publicationYear: 2013, category: 'Fiction', language: 'English', edition: 'First', description: 'A novel of loss, survival and art.', cover: '', totalCopies: 6, availableCopies: 4, registrationDate: '2026-10-10', status: 'Available' },
    { id: 'BOOK-1002', isbn: '9780061120084', title: 'To Kill a Mockingbird', author: 'Harper Lee', publisher: 'Harper Perennial', publicationYear: 2006, category: 'Classics', language: 'English', edition: 'Reprint', description: 'A modern American classic.', cover: '', totalCopies: 8, availableCopies: 3, registrationDate: '2026-10-12', status: 'Available' },
    { id: 'BOOK-1003', isbn: '9780307887436', title: 'The Lean Startup', author: 'Eric Ries', publisher: 'Currency', publicationYear: 2011, category: 'Business', language: 'English', edition: 'First', description: 'How to build successful companies.', cover: '', totalCopies: 5, availableCopies: 1, registrationDate: '2026-10-15', status: 'Available' },
    { id: 'BOOK-1004', isbn: '9780735211292', title: 'Atomic Habits', author: 'James Clear', publisher: 'Avery', publicationYear: 2018, category: 'Self Development', language: 'English', edition: 'First', description: 'Small habits that create remarkable results.', cover: '', totalCopies: 7, availableCopies: 5, registrationDate: '2026-10-18', status: 'Available' },
  ],
  members: [
    { id: 'MEM-1001', fullName: 'Amanuel Bekele', studentId: 'STU-001', department: 'Computer Science', email: 'amanuel@example.com', phone: '+251 900 000 001', registrationDate: '2026-09-01', status: 'Active' },
    { id: 'MEM-1002', fullName: 'Selamawit Tesfaye', studentId: 'STU-002', department: 'Information Systems', email: 'selam@example.com', phone: '+251 900 000 002', registrationDate: '2026-09-08', status: 'Active' },
    { id: 'MEM-1003', fullName: 'Dawit Lemma', studentId: 'STU-003', department: 'Business', email: 'dawit@example.com', phone: '+251 900 000 003', registrationDate: '2026-09-12', status: 'Active' },
  ],
  categories: [
    { id: 'CAT-1', name: 'Fiction', description: 'Novels and short fiction' },
    { id: 'CAT-2', name: 'Classics', description: 'Classical literature' },
    { id: 'CAT-3', name: 'Business', description: 'Management and entrepreneurship' },
    { id: 'CAT-4', name: 'Self Development', description: 'Personal growth and habits' },
  ],
  borrowings: [
    { id: 'TRX-1001', memberId: 'MEM-1001', bookId: 'BOOK-1002', borrowDate: '2026-11-20', dueDate: '2026-11-27', status: 'Borrowed' },
    { id: 'TRX-1002', memberId: 'MEM-1002', bookId: 'BOOK-1003', borrowDate: '2026-11-18', dueDate: '2026-11-25', status: 'Borrowed' },
  ],
  returns: [],
  reservations: [],
  activities: [
    { id: 'ACT-1', type: 'Borrowing', description: 'Amanuel borrowed To Kill a Mockingbird', timestamp: '2026-11-20T10:30:00.000Z' },
    { id: 'ACT-2', type: 'Registration', description: 'Atomic Habits was registered', timestamp: '2026-11-19T14:10:00.000Z' },
  ],
  settings: { libraryName: 'Erkab Central Library', borrowingLimit: 5, borrowingDuration: 14, overdueCharge: 5, currency: 'ETB', theme: 'light', dateFormat: 'DD/MM/YYYY' },
}
