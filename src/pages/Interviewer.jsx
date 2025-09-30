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
import { persistor } from "@/store/store"; // make sure store exports this

// Candidate Detail Modal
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
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 relative">
        <button
          className="absolute top-3 right-3 text-gray-600 hover:text-black"
          onClick={onClose}
        >
          ✖
        </button>

        <div className="flex items-center gap-4 mb-6">
          <Avatar className="h-12 w-12">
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
            <p className="text-xs text-gray-400">{email}</p>
            <p className="text-xs text-gray-400">Phone: {phone}</p>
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
                className={`px-4 py-2 rounded-2xl shadow-sm text-sm max-w-[75%] ${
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

  // Delete confirmation UI state
  const [deleteTarget, setDeleteTarget] = useState(null); // candidate object or null
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Normalize candidates
  const normalizedCandidates = candidatesRaw.map((c) => ({
    ...c,
    interviewCompleted: typeof c.interviewCompleted === "boolean" ? c.interviewCompleted : !!c.interviewCompleted,
    score: typeof c.score === "number" ? c.score : null,
    progress: typeof c.progress === "number" ? c.progress : 0,
    date: c.date || "N/A",
    phone: c.phone || "N/A",
  }));

  // Stats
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

  // Filter + Sort
  const filteredCandidates = useMemo(() => {
    let list = normalizedCandidates.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(search.toLowerCase())
    );

    switch (sortBy) {
      case "score-desc":
        list.sort((a, b) => (b.score || 0) - (a.score || 0));
        break;
      case "score-asc":
        list.sort((a, b) => (a.score || 0) - (b.score || 0));
        break;
      case "name-asc":
        list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      case "name-desc":
        list.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
        break;
      case "date-desc":
        list.sort((a, b) => new Date(b.date === "N/A" ? 0 : b.date) - new Date(a.date === "N/A" ? 0 : a.date));
        break;
      case "date-asc":
        list.sort((a, b) => new Date(a.date === "N/A" ? 0 : a.date) - new Date(b.date === "N/A" ? 0 : a.date));
        break;
      default:
        break;
    }
    return list;
  }, [normalizedCandidates, search, sortBy]);

  // PDF export (unchanged)
  const exportPDF = (c) => {
    const doc = new jsPDF();
    let y = 20;

    const name = c.name || "N/A";
    const email = c.email || "N/A";
    const phone = c.phone || "N/A";
    const date = c.date || "N/A";
    const score = typeof c.score === "number" ? `${c.score}%` : "N/A";
    const summary = c.summary || "N/A";

    doc.setFontSize(16);
    doc.text("Candidate Interview Report", 20, y);
    y += 10;

    doc.setFontSize(12);
    doc.text(`Name: ${name}`, 20, y); y += 8;
    doc.text(`Email: ${email}`, 20, y); y += 8;
    doc.text(`Phone: ${phone}`, 20, y); y += 8;
    doc.text(`Date: ${date}`, 20, y); y += 12;

    doc.text(`Final Score: ${score}`, 20, y); y += 8;
    doc.text(`Summary: ${summary}`, 20, y); y += 12;

    doc.text("Chat Transcript:", 20, y); y += 8;

    (c.chat || []).forEach((msg) => {
      const text = `${(msg.sender || "N/A").toUpperCase()}: ${msg.text || ""}`;
      const lines = doc.splitTextToSize(text, 170);
      doc.text(lines, 20, y);
      y += (lines.length * 8) + 2;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    const fileName = `${(c.name || "candidate").replace(/\s+/g, "_")}_Interview.pdf`;
    doc.save(fileName);
  };

  // CSV export
  const exportCSV = () => {
    if (filteredCandidates.length === 0) return;

    const headers = [
      "Name",
      "Email",
      "Phone",
      "Date",
      "Score",
      "Summary",
      "Status",
    ];

    const rows = filteredCandidates.map((c) => {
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

  // show delete confirmation modal
  const confirmDelete = (candidate) => {
    setDeleteTarget(candidate);
    setShowDeleteConfirm(true);
  };

  // handle delete confirmed (async so we can flush persist)
  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;

    // dispatch action with id (or pass the whole object if needed)
    dispatch(deleteCandidateAction(deleteTarget.id || deleteTarget));

    // ensure redux-persist writes the latest state to storage
    try {
      await persistor.flush(); // writes pending state to storage
    } catch (err) {
      console.warn("Failed to flush persistor (non-fatal):", err);
    }

    setShowDeleteConfirm(false);
    setDeleteTarget(null);

    // close details modal if it showed the deleted candidate
    if (selectedCandidate?.id === deleteTarget.id) {
      setSelectedCandidate(null);
    }
  };

  const handleDeleteCanceled = () => {
    setShowDeleteConfirm(false);
    setDeleteTarget(null);
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Interview Dashboard</h1>
          <p className="text-sm text-gray-500">
            Manage candidate interviews, search, sort, and review details
          </p>
        </div>

        {/* Export CSV */}
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <FileDown className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Candidates</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <Users className="w-8 h-8 text-blue-600" />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase">Completed</p>
              <p className="text-2xl font-bold">{stats.completed}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase">In Progress</p>
              <p className="text-2xl font-bold">{stats.inProgress}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase">Average Score</p>
              <p className="text-2xl font-bold">{stats.avgScore}%</p>
            </div>
            <Star className="w-8 h-8 text-purple-500" />
          </CardContent>
        </Card>
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-6">
        <div className="flex items-center gap-2 w-full md:w-1/2">
          <Search className="text-gray-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowDownAZ className="w-5 h-5 text-gray-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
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
          <CardTitle className="text-lg font-semibold text-gray-800">
            Candidate Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredCandidates.length > 0 ? (
            <div className="divide-y">
              {filteredCandidates.map((c) => (
                <div key={c.id || c.email + c.date} className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {c.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-gray-800">{c.name || "N/A"}</p>
                      <p className="text-sm text-gray-500">{c.role || "Candidate"}</p>
                      <p className="text-xs text-gray-400">{c.email || "N/A"}</p>
                    </div>
                  </div>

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
                      ? "completed"
                      : c.progress > 0
                      ? "in progress"
                      : "pending"}
                  </span>

                  <div className="flex items-center gap-4">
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

                    <Eye
                      className="w-5 h-5 text-gray-500 cursor-pointer"
                      onClick={() => setSelectedCandidate(c)}
                    />
                    <Download
                      className="w-5 h-5 text-gray-500 cursor-pointer"
                      onClick={() => exportPDF(c)}
                    />

                    {/* Three-dot menu -> confirm delete */}
                    <button
                      title="More"
                      onClick={() => confirmDelete(c)}
                      className="px-2 py-1 rounded hover:bg-gray-100"
                    >
                      ⋯
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic p-4">No candidates found.</p>
          )}
        </CardContent>
      </Card>

      {/* Candidate details modal */}
      {selectedCandidate && (
        <CandidateModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}

      {/* Delete confirmation modal */}
      {showDeleteConfirm && deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md text-center">
            <h3 className="text-lg font-semibold mb-2">Delete candidate?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will permanently remove <strong>{deleteTarget.name || "this candidate"}</strong> from history. Are you sure?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleDeleteCanceled}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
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
