// src/utils/resumeParser.js
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

// Suppress pdf.js warnings
const originalWarn = console.warn;
console.warn = (message, ...args) => {
  if (
    typeof message === "string" &&
    (message.includes("TT: undefined function") ||
      (message.includes("Font") && message.includes("is not available")))
  ) {
    return;
  }
  originalWarn(message, ...args);
};

// Setup pdf.js worker for Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

// ----------------- Extract fields -----------------
const extractFields = (text) => {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  // Extract emails
  const emails =
    text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/g) || [];

  // Extract phones
  const phoneMatches =
    text.match(/(\+?\d{1,4}[\s-]?)?(\(?\d{2,4}\)?[\s.-]?){2,5}\d{3,4}/g) || [];
  const phones = phoneMatches
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => {
      const digits = p.replace(/\D/g, "");
      return digits.length >= 8 && digits.length <= 15;
    });

  // Extract name from first 10 lines only
  let name = "";
  const candidateLines = lines.slice(0, 10);

  for (const line of candidateLines) {
    if (/resume|curriculum vitae|cv/i.test(line)) continue;
    if (emails.some((e) => line.includes(e))) continue;
    if (phones.some((p) => line.includes(p))) continue;
    if (line.length > 40) continue; // skip long lines

    // ✅ Normalize: convert ALL CAPS -> Title Case
    const normalizedLine = line
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());

    // ✅ Match: 1–4 capitalized words
    const match = normalizedLine.match(
      /^([A-Z][a-zA-Z'-]+(?:\s[A-Z][a-zA-Z'-]+){0,3})$/
    );

    if (match) {
      name = match[0];
      break;
    }
  }

  // ✅ Fallback: take first non-empty line
  if (!name && candidateLines.length > 0) {
    name = candidateLines[0];
  }

  return { name, emails, phones };
};

// ----------------- Parse resume -----------------
export const parseResume = async (file) => {
  const extension = file.name.split(".").pop().toLowerCase();
  let text = "";

  try {
    if (extension === "pdf") {
      // 🔹 PDF parsing
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        let lastY = null;
        let pageText = "";

        for (const item of content.items) {
          const y = Math.round(item.transform[5]); // vertical position
          if (lastY !== null && Math.abs(y - lastY) > 5) {
            pageText += "\n"; // new line detected
          }
          pageText += item.str + " ";
          lastY = y;
        }

        text += pageText + "\n";
      }
    } else if (extension === "docx") {
      // 🔹 DOCX parsing
      const buffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      text = result.value || "";
    } else {
      throw new Error("Unsupported file format. Please upload PDF or DOCX.");
    }
  } catch (err) {
    throw new Error("Failed to parse resume. Please upload a valid PDF or DOCX file.");
  }

  return extractFields(text);
};
