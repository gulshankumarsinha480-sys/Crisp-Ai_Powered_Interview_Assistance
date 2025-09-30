// src/components/chat/Timer.jsx
import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setTimeLeft, pauseTimer } from "@/store/candidateSlice";

const Timer = ({ questionId, initialSeconds, onTimeout }) => {
  const dispatch = useDispatch();

  // Get stored time from redux, or fallback to initial
  const time = useSelector(
    (state) => state.candidate.timers[questionId] ?? initialSeconds
  );

  const intervalRef = useRef(null);

  useEffect(() => {
    if (time <= 0) {
      if (onTimeout) onTimeout();
      return;
    }

    // Start ticking
    intervalRef.current = setInterval(() => {
      dispatch(setTimeLeft({ questionId, remainingTime: time - 1 }));
    }, 1000);

    // Cleanup on unmount → save current state
    return () => {
      clearInterval(intervalRef.current);
      dispatch(pauseTimer({ questionId, remainingTime: time }));
    };
  }, [time, dispatch, questionId, onTimeout]);

  return (
    <div className="text-right font-bold text-red-500">
      Time left: {time}s
    </div>
  );
};

export default Timer;
