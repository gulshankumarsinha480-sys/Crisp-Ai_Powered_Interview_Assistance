// src/store/candidateSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { REHYDRATE } from "redux-persist";

const initialState = {
  // Active interview session
  name: "",
  email: "",
  phone: "",
  chat: [],
  answers: [],
  summary: "",
  score: 0,
  progress: 0,
  currentQ: -1, // -1 not started, >=0 current index, -2 finished
  timers: {},
  questions: [],
  interviewCompleted: false,
  interviewStarted: false,

  // Completed sessions history
  candidates: [], // [{ id, name, email, phone, chat, answers, summary, score, progress, date, interviewCompleted }]
};

const withDefaults = (state) => ({ ...initialState, ...(state || {}) });

const candidateSlice = createSlice({
  name: "candidate",
  initialState,
  reducers: {
    setCandidateInfo: (state, action) => {
      Object.assign(state, action.payload);
    },

    addChatMessage: (state, action) => {
      const payload = action.payload;
      const last = state.chat[state.chat.length - 1];
      if (!last || last.text !== payload.text || last.sender !== payload.sender) {
        state.chat.push({ ...payload, ts: Date.now() });
      }
    },

    addAnswer: (state, action) => {
      state.answers.push(action.payload);
    },

    // Called at the end of interview (auto or manual)
    setFinalResult: (state, action) => {
      const { summary, score } = action.payload;
      state.summary = summary;
      state.score = score;
      state.interviewCompleted = true;
      state.interviewStarted = false;
      state.progress = 100;
      state.currentQ = -2;

      // Save snapshot into candidates history
      try {
        const snapshot = {
          id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          name: state.name || "Unknown",
          email: state.email || "",
          phone: state.phone || "",
          chat: state.chat ? JSON.parse(JSON.stringify(state.chat)) : [],
          answers: state.answers ? JSON.parse(JSON.stringify(state.answers)) : [],
          summary: state.summary,
          score: state.score,
          progress: state.progress,
          date: new Date().toLocaleString(),
          interviewCompleted: true,
        };

        state.candidates = [...(state.candidates || []), snapshot];
      } catch (err) {
        console.error("Failed to snapshot candidate:", err);
      }
    },

    setProgress: (state, action) => {
      state.progress = action.payload;
    },

    setCurrentQ: (state, action) => {
      state.currentQ = action.payload;
    },

    setTimeLeft: (state, action) => {
      const { questionIndex, remainingTime } = action.payload;
      if (typeof questionIndex !== "undefined") {
        state.timers[questionIndex] = remainingTime;
      }
    },

    pauseTimer: (state, action) => {
      const { questionIndex, remainingTime } = action.payload;
      if (typeof questionIndex !== "undefined") {
        state.timers[questionIndex] = remainingTime;
      }
    },

    setQuestions: (state, action) => {
      state.questions = action.payload;
    },

    setInterviewStarted: (state, action) => {
      // Mark started if explicitly true or we already have state indicating started
      state.interviewStarted = !!action.payload || state.currentQ >= 0 || state.chat.length > 0;
    },

    // Restart interview: clears active session but preserves past sessions
    resetCandidate: (state) => {
      const history = state.candidates || [];
      return {
        ...withDefaults({}),
        candidates: history,
      };
    },

    // Replace all historical data (admin)
    setCandidatesHistory: (state, action) => {
      state.candidates = action.payload || [];
    },

    // NEW: Delete candidate (payload can be id string or an object fallback)
    deleteCandidate: (state, action) => {
      const payload = action.payload;
      if (!payload) return;

      // If payload is a string — assume it's the id
      if (typeof payload === "string") {
        state.candidates = state.candidates.filter((c) => c.id !== payload);
        return;
      }

      // If payload is an object, try to remove matching id or email+date fallback
      if (typeof payload === "object") {
        if (payload.id) {
          state.candidates = state.candidates.filter((c) => c.id !== payload.id);
          return;
        }
        // fallback: match by email + date (best-effort)
        if (payload.email && payload.date) {
          state.candidates = state.candidates.filter(
            (c) => !(c.email === payload.email && c.date === payload.date)
          );
          return;
        }
      }
    },
  },

  extraReducers: (builder) => {
    builder.addCase(REHYDRATE, (state, action) => {
      return withDefaults(action.payload?.candidate);
    });
  },
});

export const {
  setCandidateInfo,
  addChatMessage,
  addAnswer,
  setFinalResult,
  setProgress,
  setCurrentQ,
  setTimeLeft,
  pauseTimer,
  setQuestions,
  setInterviewStarted,
  resetCandidate,
  setCandidatesHistory,
  deleteCandidate,
} = candidateSlice.actions;

export default candidateSlice.reducer;
