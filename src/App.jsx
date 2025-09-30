import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Interviewee from "./pages/Interviewee";
import Interviewer from "./pages/Interviewer";
import Header from "./components/layout/Header";
import WelcomeBackModal from "@/components/ui/WelcomeBackModal"; // ✅ Import the modal

function App() {
  return (
    <Router>
      {/* Global UI */}
      <Header />

      {/* ✅ Show Welcome Back Modal globally (only appears if progress exists) */}
      <WelcomeBackModal />

      {/* Page content */}
      <div className="p-4 max-w-6xl mx-auto">
        <Routes>
          <Route path="/" element={<Interviewee />} />
          <Route path="/dashboard" element={<Interviewer />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
