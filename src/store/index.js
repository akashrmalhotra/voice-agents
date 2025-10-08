import { configureStore } from '@reduxjs/toolkit'
import assistantsReducer from './slices/assistantsSlice'
import assistantAppReducer from './app/assistantSlice'

export const store = configureStore({
  reducer: {
    assistants: assistantsReducer,
    assistantsApp: assistantAppReducer,
  },
})

export default store
