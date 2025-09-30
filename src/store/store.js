import { configureStore } from "@reduxjs/toolkit";
import candidateReducer from "./candidateSlice";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage"; // localStorage

const persistConfig = {
  key: "root",
  version: 1,
  storage,
  whitelist: ["candidate"],
};

const store = configureStore({
  reducer: {
    candidate: persistReducer(
      { key: "candidate", storage, version: 1 },
      candidateReducer
    ),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
export default store;

// ✅ Utility: Clear persisted Redux storage
export const clearCandidateStorage = async () => {
  try {
    await storage.removeItem("persist:root");
    await storage.removeItem("persist:candidate");
    console.log("🧹 Cleared candidate localStorage successfully");
  } catch (err) {
    console.error("❌ Failed to clear candidate storage:", err);
  }
};
