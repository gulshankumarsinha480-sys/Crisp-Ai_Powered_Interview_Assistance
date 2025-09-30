import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addChatMessage,
  addAnswer,
  setFinalResult,
  setCandidateInfo,
  setProgress,
  setQuestions,
  setCurrentQ,
  setTimeLeft,
  setInterviewStarted,
  resetCandidate,
} from "@/store/candidateSlice";
import { generateQuestions, scoreAnswer } from "@/utils/ai";

const fallbackQuestions = [
  { level: "easy", q: "What is React?", time: 20 },
  { level: "easy", q: "Explain useState hook.", time: 20 },
  { level: "medium", q: "What is Redux and why is it useful?", time: 60 },
  { level: "medium", q: "Explain how Node.js handles async requests.", time: 60 },
  { level: "hard", q: "How would you scale a React+Node app for millions of users?", time: 120 },
  { level: "hard", q: "Explain the event loop in depth.", time: 120 },
];

const ChatBox = () => {
  const dispatch = useDispatch();
  const candidate = useSelector((s) => s.candidate);
  const {
    chat,
    answers,
    questions: persistedQuestions,
    currentQ: persistedCurrentQ,
    timers: persistedTimers,
    interviewCompleted,
  } = candidate;

  const [questions, setQuestionsLocal] = useState(persistedQuestions || []);
  const [currentQ, setCurrentQLocal] = useState(persistedCurrentQ);
  const [answerText, setAnswerText] = useState("");
  const [timeLeft, setTimeLeftLocal] = useState(
    typeof persistedTimers[persistedCurrentQ] === "number"
      ? persistedTimers[persistedCurrentQ]
      : 0
  );
  const [loadingQs, setLoadingQs] = useState(false);

  const generatedRef = useRef(Boolean(persistedQuestions && persistedQuestions.length > 0));
  const timerRef = useRef(null);
  const awaitingScoreRef = useRef(false);

  const isProfileComplete = Boolean(candidate.name && candidate.email && candidate.phone);

  // ✅ Sync state
  useEffect(() => {
    setQuestionsLocal(persistedQuestions || []);
    setCurrentQLocal(persistedCurrentQ);
    setTimeLeftLocal(
      typeof persistedTimers[persistedCurrentQ] === "number"
        ? persistedTimers[persistedCurrentQ]
        : 0
    );
  }, [persistedQuestions, persistedCurrentQ, persistedTimers]);

  // ✅ Generate questions
  useEffect(() => {
    if (generatedRef.current || !isProfileComplete) return;
    generatedRef.current = true;
    setLoadingQs(true);

    generateQuestions()
      .then((qs) => {
        const finalQs = qs?.length ? qs : fallbackQuestions;
        dispatch(setQuestions(finalQs));
        setQuestionsLocal(finalQs);
      })
      .catch(() => {
        dispatch(setQuestions(fallbackQuestions));
        setQuestionsLocal(fallbackQuestions);
      })
      .finally(() => setLoadingQs(false));
  }, [isProfileComplete, dispatch]);

  // ✅ Start question
  const startQuestion = (index) => {
    if (!questions || index >= questions.length) {
      endInterview();
      return;
    }
    dispatch(setInterviewStarted(true));
    dispatch(setCurrentQ(index));
    setCurrentQLocal(index);

    const initial =
      typeof persistedTimers[index] === "number"
        ? persistedTimers[index]
        : questions[index].time;
    dispatch(setTimeLeft({ questionIndex: index, remainingTime: initial }));
    setTimeLeftLocal(initial);

    const last = chat[chat.length - 1];
    if (!last || last.text !== questions[index].q) {
      dispatch(addChatMessage({ sender: "bot", text: questions[index].q }));
    }
  };

  // ✅ End interview
  const endInterview = () => {
    const scores = answers.map((a) => a.score || 0);
    const finalScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    dispatch(
      setFinalResult({
        score: finalScore,
        summary: "Candidate completed the interview. AI evaluation finished.",
      })
    );
    dispatch(
      addChatMessage({
        sender: "bot",
        text: `✅ Interview complete! Final Score: ${finalScore}`,
      })
    );
    dispatch(setProgress(100));
  };

  // ✅ Timer logic
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (currentQ === -1 || currentQ === -2 || !questions?.[currentQ]) return;

    const persisted = persistedTimers[currentQ];
    const initial = typeof persisted === "number" ? persisted : questions[currentQ].time;
    setTimeLeftLocal(initial);

    timerRef.current = setInterval(() => {
      setTimeLeftLocal((prev) => {
        const next = prev - 1;
        dispatch(setTimeLeft({ questionIndex: currentQ, remainingTime: Math.max(next, 0) }));
        if (next <= 0) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return Math.max(next, 0);
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      dispatch(setTimeLeft({ questionIndex: currentQ, remainingTime: timeLeft }));
    };
  }, [currentQ, questions]);

  // ✅ Auto-submit on timeout
  useEffect(() => {
    if (currentQ >= 0 && timeLeft === 0) {
      handleSubmit(true).catch(() => {});
    }
  }, [timeLeft]);

  // ✅ Handle submit
  const handleSubmit = async (auto = false) => {
    if (awaitingScoreRef.current) return;
    const userAnswer = auto ? "[No Answer]" : answerText.trim();
    if (!userAnswer) return;

    dispatch(addChatMessage({ sender: "user", text: userAnswer }));

    if (currentQ === -1) {
      if (!questions || questions.length === 0) {
        dispatch(setQuestions(fallbackQuestions));
        setQuestionsLocal(fallbackQuestions);
      }
      startQuestion(0);
      setAnswerText("");
      return;
    }

    if (currentQ === -2) return;

    try {
      awaitingScoreRef.current = true;
      const qText = questions[currentQ].q;
      const score = await scoreAnswer(qText, userAnswer);
      dispatch(addAnswer({ q: qText, a: userAnswer, score }));

      const nextIndex = currentQ + 1;
      const percent = Math.round((nextIndex / questions.length) * 100);
      dispatch(setProgress(percent));

      setTimeout(() => {
        if (nextIndex < questions.length) {
          startQuestion(nextIndex);
        } else {
          endInterview();
        }
      }, 400);
    } catch (err) {
      console.error("Error scoring answer:", err);
      const nextIndex = currentQ + 1;
      const percent = Math.round((nextIndex / (questions.length || 1)) * 100);
      dispatch(setProgress(percent));
      if (nextIndex < questions.length) {
        startQuestion(nextIndex);
      } else {
        endInterview();
      }
    } finally {
      awaitingScoreRef.current = false;
      setAnswerText("");
    }
  };

  const showStartButton =
    !candidate.interviewStarted && currentQ === -1 && isProfileComplete && questions.length > 0 && !loadingQs;

  // ✅ Completed interview screen
  if (interviewCompleted) {
    return (
      <div className="p-4 sm:p-6 bg-white shadow-xl rounded-2xl flex flex-col items-center gap-4 h-full text-center">
        <h2 className="text-xl sm:text-2xl font-bold">✅ Interview Complete!</h2>
        <p className="text-base sm:text-lg text-gray-600">
          Final Score: <strong>{candidate.score}</strong>
        </p>
        <p className="text-sm sm:text-base text-gray-500">{candidate.summary}</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-white shadow-xl rounded-2xl flex flex-col gap-4 h-full w-full">
      {/* Header */}
      {candidate.interviewStarted && currentQ >= 0 && currentQ < questions.length && (
        <div className="flex flex-wrap justify-between items-center text-xs sm:text-sm font-semibold bg-gray-50 p-2 sm:p-3 rounded-lg">
          <span className="text-gray-700">
            Q {currentQ + 1} / {questions.length} •{" "}
            <span className="capitalize">{questions[currentQ].level}</span>
          </span>
          <span className="text-red-500 font-bold text-sm sm:text-base">{timeLeft}s</span>
        </div>
      )}

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto space-y-3 max-h-[50vh] sm:max-h-[450px] p-3 border rounded-lg bg-gray-50 text-sm sm:text-base">
        {chat.length === 0 && !candidate.interviewStarted && (
          <p className="text-center text-gray-500 italic">Interview not started yet...</p>
        )}
        {chat.map((msg, i) => (
          <div
            key={i + String(msg.ts || "")}
            className={`px-3 sm:px-4 py-2 rounded-2xl shadow-sm max-w-[85%] ${
              msg.sender === "bot"
                ? "bg-gray-200 text-gray-800 self-start"
                : "bg-blue-600 text-white self-end ml-auto"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {loadingQs && (
        <div className="text-center text-gray-500 italic text-sm sm:text-base">
          🤖 Generating interview questions...
        </div>
      )}

      {/* 🚀 Start Button */}
      {showStartButton && (
        <div className="flex justify-center mt-2 sm:mt-4">
          <button
            className="bg-green-600 hover:bg-green-700 text-white text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3 rounded-xl shadow-md transition w-full sm:w-auto"
            onClick={() => {
              dispatch(setInterviewStarted(true));
              startQuestion(0);
            }}
          >
            🚀 Start Interview
          </button>
        </div>
      )}

      {/* 📝 Answer input */}
      {candidate.interviewStarted && currentQ >= 0 && currentQ < questions.length && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center mt-4 w-full">
          <input
            className="flex-1 border p-2 sm:p-3 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-400 outline-none text-sm sm:text-base"
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Type your answer..."
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(false);
              }
            }}
          />
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base px-4 sm:px-5 py-2 rounded-xl shadow-md transition w-full sm:w-auto"
            onClick={() => handleSubmit(false)}
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatBox;
