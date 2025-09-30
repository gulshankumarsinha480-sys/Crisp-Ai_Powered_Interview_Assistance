// src/components/forms/ResumeUpload.jsx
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
    if (f && !["application/pdf", 
               "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(f.type)) {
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
    <div className="space-y-4">
      <Input type="file" accept=".pdf,.docx" onChange={handleFileChange} />
      <Button onClick={handleUpload} disabled={loading}>
        {loading ? "Processing..." : "Upload Resume"}
      </Button>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {(data.name || data.email || data.phone) && (
        <div className="space-y-2 mt-4">
          <Input
            placeholder="Name"
            name="name"
            value={data.name}
            onChange={handleInputChange}
            ref={nameRef}
          />
          <Input
            placeholder="Email"
            name="email"
            value={data.email}
            onChange={handleInputChange}
          />
          <Input
            placeholder="Phone"
            name="phone"
            value={data.phone}
            onChange={handleInputChange}
          />
          <Button onClick={handleConfirm}>Confirm & Continue</Button>
        </div>
      )}
    </div>
  );
}
