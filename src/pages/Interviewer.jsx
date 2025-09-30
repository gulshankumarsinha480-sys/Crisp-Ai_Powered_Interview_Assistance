// src/pages/Interviewer.jsx
import { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  CheckCircle,
  Clock,
  Star,
  Users,
  Eye,
  Download,
  Search,
  ArrowDownAZ,
  FileDown,
} from "lucide-react";
import jsPDF from "jspdf";
import { deleteCandidate as deleteCandidateAction } from "@/store/candidateSlice";
import { persistor } from "@/store/store";

// Responsive Candidate Detail Modal
function CandidateModal({ candidate, onClose }) {
  if (!candidate) return null;

  const name = candidate.name || "N/A";
  const role = candidate.role || "Candidate";
  const email = candidate.email || "N/A";
  const phone = candidate.phone || "N/A";
  const score = typeof candidate.score === "number" ? `${candidate.score}%` : "N/A";
  const summary = candidate.summary || "N/A";
  const date = candidate.date || "N/A";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-3 right-3 text-gray-600 hover:text-black"
          onClick={onClose}
        >
          ✖
        </button>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-6 text-center sm:text-left">
          <Avatar className="h-16 w-16">
            <AvatarFallback>
              {name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{name}</h2>
            <p className="text-sm text-gray-500">{role}</p>
            <p className="text-xs text-gray-400 break-all">{email}</p>
            <p className="text-xs text-gray-400 break-all">Phone: {phone}</p>
            <p className="text-xs text-gray-400">Date: {date}</p>
          </div>
        </div>

        {score !== "N/A" && (
          <div className="mb-4">
            <p className="text-sm text-gray-500 uppercase">Final Score</p>
            <p
              className={`text-lg font-bold ${
                candidate.score >= 85
                  ? "text-emerald-600"
                  : candidate.score >= 70
                  ? "text-yellow-600"
                  : "text-red-500"
              }`}
            >
              {score} — {summary}
            </p>
          </div>
        )}

        <div className="max-h-[400px] overflow-y-auto space-y-3 border p-4 rounded-lg bg-gray-50">
          {candidate.chat?.length > 0 ? (
            candidate.chat.map((msg, i) => (
              <div
                key={i}
                className={`px-4 py-2 rounded-2xl shadow-sm text-sm w-fit ${
                  msg.sender === "bot"
                    ? "bg-gray-200 text-gray-800 self-start"
                    : "bg-blue-600 text-white self-end ml-auto"
                }`}
              >
                {msg.text}
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 italic">No chat history available</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Interviewer() {
  const dispatch = useDispatch();
  const candidatesRaw = useSelector((state) => state.candidate.candidates || []);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("score-desc");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Normalize candidates
  const normalizedCandidates = candidatesRaw.map((c) => ({
    ...c,
    interviewCompleted: !!c.interviewCompleted,
    score: typeof c.score === "number" ? c.score : null,
    progress: typeof c.progress === "number" ? c.progress : 0,
    date: c.date || "N/A",
    phone: c.phone || "N/A",
  }));

  const stats = {
    total: normalizedCandidates.length,
    completed: normalizedCandidates.filter((c) => c.interviewCompleted).length,
    inProgress: normalizedCandidates.filter((c) => c.progress > 0 && !c.interviewCompleted).length,
    avgScore:
      normalizedCandidates.length > 0
        ? Math.round(
            normalizedCandidates.reduce((sum, c) => sum + (typeof c.score === "number" ? c.score : 0), 0) /
              normalizedCandidates.length
          )
        : 0,
  };

  const filteredCandidates = useMemo(() => {
    let list = normalizedCandidates.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(search.toLowerCase())
    );

    switch (sortBy) {
      case "score-desc": list.sort((a, b) => (b.score || 0) - (a.score || 0)); break;
      case "score-asc": list.sort((a, b) => (a.score || 0) - (b.score || 0)); break;
      case "name-asc": list.sort((a, b) => (a.name || "").localeCompare(b.name || "")); break;
      case "name-desc": list.sort((a, b) => (b.name || "").localeCompare(a.name || "")); break;
      case "date-desc": list.sort((a, b) => new Date(b.date) - new Date(a.date)); break;
      case "date-asc": list.sort((a, b) => new Date(a.date) - new Date(b.date)); break;
      default: break;
    }
    return list;
  }, [normalizedCandidates, search, sortBy]);

  const confirmDelete = (candidate) => {
    setDeleteTarget(candidate);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    dispatch(deleteCandidateAction(deleteTarget.id || deleteTarget));
    try { await persistor.flush(); } catch {}
    setShowDeleteConfirm(false);
    setDeleteTarget(null);
    if (selectedCandidate?.id === deleteTarget.id) setSelectedCandidate(null);
  };

  // ---------- EXPORT: CSV ----------
  const exportCSV = () => {
    const list = filteredCandidates;
    if (!list || list.length === 0) {
      // nothing to export
      return;
    }

    const headers = ["Name", "Email", "Phone", "Date", "Score", "Summary", "Status"];
    const rows = list.map((c) => {
      const name = c.name || "N/A";
      const email = c.email || "N/A";
      const phone = c.phone || "N/A";
      const date = c.date || "N/A";
      const score = typeof c.score === "number" ? c.score : "N/A";
      const summary = (c.summary || "N/A").replace(/"/g, '""');
      const status = c.interviewCompleted ? "Completed" : c.progress > 0 ? "In Progress" : "Pending";

      return [
        `"${name}"`,
        `"${email}"`,
        `"${phone}"`,
        `"${date}"`,
        `"${score}"`,
        `"${summary}"`,
        `"${status}"`,
      ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "interview_results.csv";
    link.click();
  };

  // ---------- EXPORT: PDF (includes chat history) ----------
  const exportPDF = (c) => {
    if (!c) return;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const left = 40;
    const pageWidth = 595; // approx for a4 in pts
    let y = 40;
    const lineHeight = 14;
    const maxWidth = pageWidth - left * 2;

    // Header
    doc.setFontSize(18);
    doc.text("Candidate Interview Report", left, y);
    y += 24;

    // Basic info
    doc.setFontSize(11);
    doc.text(`Name: ${c.name || "N/A"}`, left, y); y += lineHeight;
    doc.text(`Email: ${c.email || "N/A"}`, left, y); y += lineHeight;
    doc.text(`Phone: ${c.phone || "N/A"}`, left, y); y += lineHeight;
    doc.text(`Date: ${c.date || "N/A"}`, left, y); y += lineHeight;
    doc.text(`Final Score: ${typeof c.score === "number" ? `${c.score}%` : "N/A"}`, left, y); y += lineHeight;
    doc.text(`Summary: ${c.summary || "N/A"}`, left, y); y += lineHeight * 1.5;

    // Chat/Transcript header
    doc.setFontSize(13);
    doc.text("Interview Transcript (Bot / User):", left, y);
    y += lineHeight + 6;
    doc.setFontSize(10);

    if (c.chat && c.chat.length > 0) {
      c.chat.forEach((msg, idx) => {
        // prepare label
        const label = msg.sender === "bot" ? "Bot" : "User";
        const text = `${label}: ${msg.text || ""}`;

        // split into lines for max width
        const lines = doc.splitTextToSize(text, maxWidth);
        lines.forEach((ln) => {
          if (y > 760) { // near bottom of page, create new
            doc.addPage();
            y = 40;
          }
          doc.text(ln, left, y);
          y += lineHeight;
        });
        y += 2;
      });
    } else {
      doc.text("No chat history available.", left, y);
      y += lineHeight;
    }

    // Answers array (if present) — optional additional section
    if (c.answers && c.answers.length > 0) {
      y += lineHeight;
      doc.setFontSize(12);
      doc.text("Recorded Answers (scored):", left, y);
      y += lineHeight;
      doc.setFontSize(10);

      c.answers.forEach((ans, i) => {
        const q = ans.q || `Q${i + 1}`;
        const a = ans.a || "";
        const score = typeof ans.score === "number" ? `Score: ${ans.score}` : "";
        const combined = `${q} — ${a} ${score}`.trim();
        const lines = doc.splitTextToSize(combined, maxWidth);
        lines.forEach((ln) => {
          if (y > 760) { doc.addPage(); y = 40; }
          doc.text(ln, left, y);
          y += lineHeight;
        });
        y += 4;
      });
    }

    const fileName = `${(c.name || "candidate").replace(/\s+/g, "_")}_Interview.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="p-4 sm:p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Interview Dashboard</h1>
          <p className="text-sm text-gray-500">Manage candidate interviews, search, sort, and review details</p>
        </div>
        <button
          onClick={() => exportCSV()}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 w-full sm:w-auto"
        >
          <FileDown className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Candidates", value: stats.total, icon: <Users className="w-8 h-8 text-blue-600" /> },
          { label: "Completed", value: stats.completed, icon: <CheckCircle className="w-8 h-8 text-emerald-600" /> },
          { label: "In Progress", value: stats.inProgress, icon: <Clock className="w-8 h-8 text-orange-500" /> },
          { label: "Average Score", value: `${stats.avgScore}%`, icon: <Star className="w-8 h-8 text-purple-500" /> },
        ].map((stat, i) => (
          <Card key={i} className="shadow-md">
            <CardContent className="p-4 sm:p-6 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase">{stat.label}</p>
                <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
              </div>
              {stat.icon}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full sm:w-1/2">
          <Search className="text-gray-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <ArrowDownAZ className="w-5 h-5 text-gray-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded-lg px-3 py-2 w-full sm:w-auto"
          >
            <option value="score-desc">Score: High → Low</option>
            <option value="score-asc">Score: Low → High</option>
            <option value="name-asc">Name: A → Z</option>
            <option value="name-desc">Name: Z → A</option>
            <option value="date-desc">Date: Newest</option>
            <option value="date-asc">Date: Oldest</option>
          </select>
        </div>
      </div>

      {/* Candidate List */}
      <Card className="shadow-md mt-4">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-800">Candidate Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredCandidates.length > 0 ? (
            <div className="divide-y">
              {filteredCandidates.map((c) => (
                <div
                  key={c.id || c.email + c.date}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-4 gap-4"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <Avatar>
                      <AvatarFallback>
                        {c.name?.split(" ").map((n) => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-gray-800">{c.name || "N/A"}</p>
                      <p className="text-sm text-gray-500">{c.role || "Candidate"}</p>
                      <p className="text-xs text-gray-400 break-all">{c.email || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-md ${
                        c.interviewCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : c.progress > 0
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {c.interviewCompleted
                        ? "Completed"
                        : c.progress > 0
                        ? "In Progress"
                        : "Pending"}
                    </span>

                    <p
                      className={`font-semibold ${
                        c.score === null
                          ? "text-gray-400"
                          : c.score >= 85
                          ? "text-emerald-600"
                          : c.score >= 70
                          ? "text-yellow-600"
                          : "text-red-500"
                      }`}
                    >
                      {c.score !== null ? `${c.score}%` : "Pending"}
                    </p>
                    <span className="text-xs text-gray-400">{c.date || "N/A"}</span>

                    <div className="flex items-center gap-3">
                      <Eye className="w-5 h-5 text-gray-500 cursor-pointer" onClick={() => setSelectedCandidate(c)} />
                      <Download className="w-5 h-5 text-gray-500 cursor-pointer" onClick={() => exportPDF(c)} />
                      <button
                        onClick={() => confirmDelete(c)}
                        className="px-2 py-1 rounded hover:bg-gray-100"
                        title="Delete"
                      >
                        ⋯
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic p-4 text-center">No candidates found.</p>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {selectedCandidate && (
        <CandidateModal candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
      )}

      {showDeleteConfirm && deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md text-center">
            <h3 className="text-lg font-semibold mb-2">Delete candidate?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will permanently remove{" "}
              <strong>{deleteTarget.name || "this candidate"}</strong> from history. Are you sure?
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 w-full sm:w-auto"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 w-full sm:w-auto"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
