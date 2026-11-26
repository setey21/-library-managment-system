export const initialLibraryState = {
  books: [],
  members: [],
  categories: [],
  borrowings: [],
  returns: [],
  reservations: [],
  activities: [],
  settings: {},
}

export function libraryReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload }
    case 'SET_DOMAIN':
      return { ...state, [action.domain]: action.value }
    case 'ADD_ACTIVITY':
      return { ...state, activities: [action.value, ...state.activities].slice(0, 100) }
    default:
      return state
  }
}
