import { useState, ChangeEvent, useEffect } from "react";
import axios from "axios";
import { Disclosure } from "@headlessui/react";
import { saveAs } from "file-saver";
import { Document, Packer, Paragraph } from "docx";

const App = () => {
  // Define state
  const [inputText, setInputText] = useState<string>("");
  const [summary, setSummary] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(
    localStorage.getItem("darkMode") === "true"
  );

  // Dark mode toggle
  const toggleDarkMode = () => {
    setDarkMode((prevMode) => {
      const newMode = !prevMode;
      localStorage.setItem("darkMode", newMode.toString());
      return newMode;
    });
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Handle text input
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  // Handle file upload
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  // Summarization API call (GPT-3.5 Turbo Integrated)
  const handleSummarize = async () => {
    if (!inputText && !file) {
      alert("Please enter text or upload a file.");
      return;
    }

    setLoading(true);
    setSummary(""); // Clear previous summary

    try {
      let response;

      if (file) {
        const formData = new FormData();
        formData.append("file", file);

        response = await axios.post(
          "http://127.0.0.1:8000/api/summarize/",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      } else {
        // 🔥 API Call to GPT-3.5 Turbo
        response = await axios.post("http://127.0.0.1:8000/api/summarize/", {
          text: inputText,
          model: "gpt-3.5-turbo",
          max_tokens: 500, // Ensuring better summarization
          temperature: 0.7, // Keeping responses controlled
        });
      }

      setSummary(response.data.summary_text);
    } catch (error) {
      console.error("Error summarizing text:", error);
      alert("Failed to summarize.");
    }

    setLoading(false);
  };

  // ✅ Fixed `.docx` Download Function (Proper Formatting)
  const downloadSummaryAsDocx = () => {
    if (!summary) {
      alert("No summary available to download.");
      return;
    }

    try {
      // ✅ Create a properly structured Word document
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: summary
              .split("\n") // ✅ Splitting paragraphs properly
              .map((line) => new Paragraph(line)), // ✅ Creating separate paragraphs
          },
        ],
      });

      // ✅ Generate the .docx file and trigger the download
      Packer.toBlob(doc).then((blob) => {
        saveAs(blob, "summary.docx");
      });
    } catch (error) {
      console.error("Error generating .docx file:", error);
      alert("Failed to download summary.");
    }
  };

  return (
    <div
      className={
        darkMode ? "dark bg-gray-900 text-black" : "bg-gray-100 text-black"
      }
    >
      {/* Header */}
      <Disclosure
        as="nav"
        className="bg-gradient-to-br from-[#141E30] via-[#1E2535] to-[#3A0D40] text-white p-6 rounded-lg shadow-lg flex justify-between items-center"
      >
        <div className="max-w-5xl px-2 sm:px-6 lg:px-8">
          <div className="relative flex h-12 items-center justify-between">
            <h1 className="text-white text-3xl font-bold tracking-[0.2em]">
              AI Text Summarizer🤖
            </h1>
          </div>
        </div>
      </Disclosure>

      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDarkMode}
        className="absolute top-7 right-10 px-5 py-4 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition"
      >
        {darkMode ? "☀️ Light " : "🌙 Dark "}
      </button>

      {/* Main Container */}
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="flex flex-row w-full max-full min-h-[620px] bg-white shadow-lg rounded-lg p-8">
          {/* Left Section - Input */}
          <div className="w-1/2 pr-4">
            {/* Text Input */}
            <textarea
              className="w-full h-110 p-6 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none shadow-sm"
              placeholder="Enter text here..."
              value={inputText}
              onChange={handleTextChange}
            />

            {/* File Upload */}
            <label className="mr-4 w-full flex items-center justify-center px-6 py-3 bg-gradient-to-br from-[#1E2535] to-[#3A0D40] text-white font-semibold rounded-lg cursor-pointer hover:bg-gradient-to-br from-[#1E2535] to-[#3A0D40] transition">
              <span>📂 Choose File</span>
              <input
                type="file"
                className="hidden"
                accept=".txt,.pdf,.docx"
                onChange={handleFileChange}
              />
            </label>
            {file && (
              <p className="mt-2 text-gray-600 text-center">{file.name}</p>
            )}

            {/* Summarize Button */}
            <button
              onClick={handleSummarize}
              disabled={loading}
              className="mt-4 w-full py-3 bg-[#1E2535] text-white font-semibold rounded-lg hover:bg-[#3A0D40] disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md transition duration-300 ease-out flex items-center justify-center"
            >
              {loading ? (
                <svg
                  className="mr-3 size-5 animate-spin text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="white"
                    strokeWidth="4"
                    strokeDasharray="32"
                  />
                </svg>
              ) : (
                "Summarize"
              )}
            </button>
          </div>

          {/* Right Section - Scrollable Summary Output */}
          <div className="w-1/2 pl-4">
            <h1 className="text-xl font-bold text-black-600 mb-4 text-center">
              Summary
            </h1>
            <div className="w-full h-120 p-6 bg-gray-50 border border-gray-300 rounded-lg shadow-sm overflow-y-auto max-h-[500px]">
              <p className="text-gray-600 mt-6 whitespace-pre-wrap">
                {summary}
              </p>
            </div>

            {/* ✅ Fixed Download Button */}
            <button
              onClick={downloadSummaryAsDocx}
              className="mt-4 px-6 py-3 bg-[#1E2535] text-white font-semibold rounded-lg hover:bg-[#3A0D40] transition duration-300"
            >
              Download as .docx
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
