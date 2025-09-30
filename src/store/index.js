// src/store/index.js
import { configureStore, combineReducers } from "@reduxjs/toolkit"
import { persistReducer, persistStore } from "redux-persist"
import storage from "redux-persist/lib/storage" // defaults to localStorage

// reducers
import candidateReducer from "./candidateSlice"
// later: import interviewReducer from "./interviewSlice"

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["candidate"], // ✅ only persist candidate slice for now
}

const rootReducer = combineReducers({
  candidate: candidateReducer,
  // interview: interviewReducer, // add when ready
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // ✅ silence redux-persist warnings
    }),
})

export const persistor = persistStore(store)
