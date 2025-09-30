import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseResume } from "@/utils/resumeParser";

export default function ResumeUpload({ onExtract }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState({ name: "", email: "", phone: "" });

  const nameRef = useRef(null);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (
      f &&
      ![
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ].includes(f.type)
    ) {
      setError("Only PDF and DOCX files are supported.");
      setFile(null);
      return;
    }
    setError("");
    setFile(f);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const extracted = await parseResume(file);

      const newData = {
        name: extracted.name?.trim() || "",
        email: extracted.emails?.[0]?.trim() || "",
        phone: extracted.phones?.[0]?.trim() || "",
      };

      setData(newData);
      setFile(null); // clear file input

      // Auto-focus name field if not detected
      if (!newData.name && nameRef.current) {
        nameRef.current.focus();
      }
    } catch (err) {
      setError(err.message || "Failed to parse resume.");
    }

    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleConfirm = () => {
    const { name, email, phone } = data;

    if (!name || !email || !phone) {
      setError("Please fill all fields before continuing.");
      return;
    }

    // basic validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^\+?\d{8,15}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Please enter a valid phone number.");
      return;
    }

    setError("");
    onExtract(data);
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4 sm:p-6 md:p-8 bg-white rounded-lg shadow-sm space-y-4">
      {/* File Upload */}
      <Input
        type="file"
        accept=".pdf,.docx"
        onChange={handleFileChange}
        className="text-sm sm:text-base cursor-pointer"
      />

      <Button
        onClick={handleUpload}
        disabled={loading}
        className="w-full text-sm sm:text-base py-2 sm:py-3"
      >
        {loading ? "Processing..." : "📤 Upload Resume"}
      </Button>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-sm sm:text-base text-center">{error}</p>
      )}

      {/* Extracted Details Form */}
      {(data.name || data.email || data.phone) && (
        <div className="space-y-3 mt-4">
          <Input
            placeholder="Full Name"
            name="name"
            value={data.name}
            onChange={handleInputChange}
            ref={nameRef}
            className="text-sm sm:text-base py-2 sm:py-3"
          />
          <Input
            placeholder="Email Address"
            name="email"
            value={data.email}
            onChange={handleInputChange}
            className="text-sm sm:text-base py-2 sm:py-3"
          />
          <Input
            placeholder="Phone Number"
            name="phone"
            value={data.phone}
            onChange={handleInputChange}
            className="text-sm sm:text-base py-2 sm:py-3"
          />

          <Button
            onClick={handleConfirm}
            className="w-full text-sm sm:text-base py-2 sm:py-3"
          >
            ✅ Confirm & Continue
          </Button>
        </div>
      )}
    </div>
  );
}
