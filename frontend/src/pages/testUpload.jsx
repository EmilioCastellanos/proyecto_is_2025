import { useMemo, useRef, useState } from "react";
import API from "../api/axios";

function TestUpload() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [path, setPath] = useState("images/test/" + Date.now() + ".jpg");
  const [status, setStatus] = useState("");
  const [downloadURL, setDownloadURL] = useState("");

  const canUpload = useMemo(() => Boolean(selectedFile && path.trim().length > 0), [selectedFile, path]);

  const onPickFile = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setSelectedFile(f);
      if (!path || path.endsWith("/")) {
        setPath((prev) => (prev || "images/test/") + f.name);
      }
    }
  };

  const generateDummyImage = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#4f46e5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Diagonal stripe
    ctx.fillStyle = "#22d3ee";
    ctx.rotate((-10 * Math.PI) / 180);
    ctx.fillRect(-100, 150, 800, 120);
    ctx.resetTransform();

    // Text
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.textAlign = "center";
    ctx.fillText("HabitChallenge Test", canvas.width / 2, canvas.height / 2);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (blob) {
      const file = new File([blob], `dummy_${Date.now()}.jpg`, { type: "image/jpeg" });
      setSelectedFile(file);
      if (!path || path.endsWith("/")) {
        setPath(`images/test/${file.name}`);
      }
      // set preview in file input is not possible; just keep state
    }
  };

  const upload = async () => {
    if (!canUpload) return;
    setStatus("Uploading...");
    setDownloadURL("");
    try {
      const form = new FormData();
      form.append("path", path);
      form.append("file", selectedFile);

      // Backend: POST /api/image/upload expected
      const res = await API.post("/evidence/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Expecting { url } or similar
      const url = res?.data?.url || res?.data?.downloadURL || res?.data;
      setDownloadURL(typeof url === "string" ? url : "");
      setStatus("Upload complete");
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Upload failed";
      setStatus(msg);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Image Upload Test</h2>

      <div style={{ display: "grid", gap: 12, maxWidth: 520 }}>
        <label style={{ display: "grid", gap: 6 }}>
          <span>Storage path (Firebase Storage path)</span>
          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="images/users/user_123/profile.jpg"
            style={{ padding: 8, border: "1px solid #ddd", borderRadius: 8 }}
          />
        </label>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={onPickFile} />
          <button type="button" onClick={generateDummyImage} style={{ padding: "8px 12px", borderRadius: 8 }}>
            Generate dummy image
          </button>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button
            type="button"
            onClick={upload}
            disabled={!canUpload}
            style={{ padding: "10px 14px", borderRadius: 8, background: canUpload ? "#22c55e" : "#94a3b8", color: "white" }}
          >
            Subir
          </button>
          {selectedFile ? <span>{selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)</span> : <span>No file selected</span>}
        </div>

        {status && <div style={{ color: "#334155" }}>{status}</div>}

        {downloadURL && (
          <div style={{ marginTop: 12 }}>
            <div>Download URL:</div>
            <a href={downloadURL} target="_blank" rel="noreferrer">
              {downloadURL}
            </a>
            <div style={{ marginTop: 12 }}>
              <img src={downloadURL} alt="uploaded" style={{ maxWidth: 320, borderRadius: 12, border: "1px solid #e2e8f0" }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TestUpload;


