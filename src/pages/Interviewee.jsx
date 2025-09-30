import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ResumeUpload from "@/components/forms/ResumeUpload";
import ChatBox from "@/components/chat/ChatBox";
import Hero from "@/components/layout/Hero";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSelector, useDispatch } from "react-redux";
import {
  setCandidateInfo,
  resetCandidate,
  setInterviewStarted,
} from "@/store/candidateSlice";
import { clearCandidateStorage } from "@/store/store";

export default function Interviewee() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const candidate = useSelector((s) => s.candidate) || {};
  const uploadRef = useRef(null);
  const [showUpload, setShowUpload] = useState(false);

  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const mountedRef = useRef(false);

  const handleExtract = (data) => dispatch(setCandidateInfo(data));

  const handleGetStarted = async () => {
    await clearCandidateStorage();
    dispatch(resetCandidate());
    dispatch(setInterviewStarted(false));

    setShowUpload(true);
    setTimeout(() => uploadRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;

    const hasOngoingSession =
      candidate?.interviewStarted &&
      candidate?.currentQ >= 0 &&
      candidate?.chat?.length > 0 &&
      !candidate?.interviewCompleted;

    const isEmptySession =
      !candidate?.name &&
      !candidate?.email &&
      !candidate?.phone &&
      (!candidate?.chat || candidate?.chat.length === 0) &&
      (!candidate?.questions || candidate?.questions.length === 0) &&
      candidate?.currentQ === -1;

    if (isEmptySession) {
      dispatch(resetCandidate());
      dispatch(setInterviewStarted(false));
      return;
    }

    if (hasOngoingSession) {
      setShowWelcomeBack(true);
    }
  }, [candidate, dispatch]);

  const handleContinue = () => {
    dispatch(setInterviewStarted(true));
    setShowWelcomeBack(false);
  };

  const handleRestart = async () => {
    await clearCandidateStorage();
    dispatch(resetCandidate());
    dispatch(setInterviewStarted(false));
    setShowWelcomeBack(false);
    setShowUpload(false);
    window.scrollTo(0, 0);
  };

  const isComplete = !!(candidate?.name && candidate?.email && candidate?.phone);

  return (
    <div className="p-4 sm:p-6 md:p-10 space-y-8 max-w-6xl mx-auto">
      {/* ✅ Welcome Back Modal */}
      {showWelcomeBack && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm sm:max-w-md space-y-6 text-center">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">👋 Welcome Back!</h2>
            <p className="text-sm text-gray-600">
              We found an unfinished interview. Would you like to continue or start fresh?
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
              <button
                onClick={handleContinue}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full sm:w-auto"
              >
                Continue
              </button>
              <button
                onClick={handleRestart}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 w-full sm:w-auto"
              >
                Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Step 1: Hero Section */}
      {!isComplete && !candidate?.name && (
        <div className="px-2 sm:px-4">
          <Hero onGetStarted={handleGetStarted} />
        </div>
      )}

      {/* ✅ Step 2: Resume Upload */}
      {!isComplete && showUpload && (
        <div ref={uploadRef} className="animate-fadeInUp max-w-lg mx-auto w-full">
          <ResumeUpload onExtract={handleExtract} />
        </div>
      )}

      {/* ✅ Step 3: Interview Screen */}
      {isComplete && (
        <div className="space-y-8">
          {/* Candidate Profile Card */}
          <Card className="shadow-lg rounded-2xl border border-gray-200 w-full">
            <CardHeader className="flex flex-col sm:flex-row items-center sm:items-start gap-3 border-b pb-4 text-center sm:text-left">
              <Avatar className="h-14 w-14">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${candidate?.name}`}
                />
                <AvatarFallback>{candidate?.name?.charAt(0) || "?"}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-lg sm:text-xl font-semibold text-gray-800">
                Candidate Profile
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6 pt-4">
              {/* ✅ Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-center sm:text-left">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">Full Name</p>
                  <p className="text-sm sm:text-base font-semibold text-gray-800">
                    {candidate?.name || "Missing"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">Email Address</p>
                  <p className="text-sm sm:text-base font-semibold text-gray-800 break-all">
                    {candidate?.email || "Missing"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">Phone Number</p>
                  <p className="text-sm sm:text-base font-semibold text-gray-800 break-all">
                    {candidate?.phone || "Missing"}
                  </p>
                </div>
              </div>

              {/* Status Badges */}
              <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                <span className="inline-flex items-center gap-2 px-3 py-1 text-xs sm:text-sm font-medium rounded-md border bg-emerald-100 text-emerald-700 border-emerald-200">
                  📄 Resume Uploaded
                </span>

                {candidate?.interviewCompleted ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 text-xs sm:text-sm font-medium rounded-md border bg-emerald-100 text-emerald-700 border-emerald-200">
                    ✅ Interview Completed
                  </span>
                ) : candidate?.interviewStarted ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 text-xs sm:text-sm font-medium rounded-md border bg-blue-100 text-blue-700 border-blue-200">
                    🔵 Interview Active
                  </span>
                ) : null}
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 uppercase">Interview Progress</p>
                <Progress value={candidate?.progress || 0} className="h-2" />
              </div>

              {/* Final Score */}
              {candidate?.score > 0 && (
                <div className="pt-2 text-center sm:text-left">
                  <p className="text-xs font-medium text-gray-500 uppercase">Final Score</p>
                  <p
                    className={`text-lg sm:text-xl font-bold ${
                      candidate?.score >= 60 ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {candidate?.score} / 100
                  </p>
                  <p className="text-sm text-gray-600">{candidate?.summary}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chat UI */}
          <Card className="h-[500px] sm:h-[600px] flex flex-col shadow-xl rounded-2xl border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl font-semibold text-gray-800 text-center sm:text-left">
                Interview Chat
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col bg-gray-50 rounded-xl p-2 sm:p-4">
              <ChatBox candidate={candidate} />
            </CardContent>
          </Card>

          {/* ✅ Step 4: Post-Interview Actions */}
          {candidate?.interviewCompleted && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
              <button
                onClick={handleRestart}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                🚀 Start New Interview
              </button>

              <button
                onClick={() => navigate("/dashboard")}
                className="w-full sm:w-auto px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
              >
                📊 View Interviewer Dashboard
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
