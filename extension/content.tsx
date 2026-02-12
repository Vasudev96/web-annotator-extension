import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

/* ---------- Shadow DOM Setup ---------- */

const host = document.createElement("div");
host.style.position = "fixed";
host.style.top = "0";
host.style.left = "0";
host.style.zIndex = "999999";
document.body.appendChild(host);

const shadow = host.attachShadow({ mode: "open" });

const container = document.createElement("div");
shadow.appendChild(container);

/* ---------- Types ---------- */

type Annotation = {
  id: string;
  elementId: string;
  top: number;
  left: number;
  content: string;
};

/* ---------- Storage Helpers ---------- */

const STORAGE_KEY = "web-annotator-annotations";

function saveAnnotations(data: Annotation[]) {
  chrome.storage.local.set({ [STORAGE_KEY]: data });
}

function loadAnnotations(): Promise<Annotation[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      resolve(result[STORAGE_KEY] || []);
    });
  });
}

/* ---------- App Component ---------- */

function App() {
  const [isSelecting, setIsSelecting] = useState(false);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);

  /* ---------- Load Stored Annotations On Mount ---------- */

  useEffect(() => {
    loadAnnotations().then((stored) => {
      setAnnotations(stored);
    });
  }, []);

  /* ---------- Save On Change ---------- */

  useEffect(() => {
    saveAnnotations(annotations);
  }, [annotations]);

  /* ---------- Click Capture Logic ---------- */

  useEffect(() => {
    if (!isSelecting) return;

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const target = e.target as HTMLElement;

      const elementId = "annotator-" + crypto.randomUUID();
      target.setAttribute("data-annotator-id", elementId);

      const rect = target.getBoundingClientRect();

      const newNote: Annotation = {
        id: crypto.randomUUID(),
        elementId,
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX + rect.width + 8,
        content: "",
      };

      setAnnotations((prev) => [...prev, newNote]);
      setIsSelecting(false);
    };

    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, [isSelecting]);

  return (
    <>
      {/* ---------- Toolbar ---------- */}
      <div
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          background: "white",
          padding: "10px",
          border: "1px solid black",
          borderRadius: "6px",
          fontFamily: "Arial",
        }}
      >
        <button onClick={() => setIsSelecting(!isSelecting)}>
          {isSelecting ? "Cancel" : "Add Comment"}
        </button>

        {isSelecting && (
          <div style={{ marginTop: "6px", fontSize: "12px" }}>
            Click any element on page
          </div>
        )}
      </div>

      {/* ---------- Side Panel ---------- */}
      <div
        style={{
          position: "fixed",
          top: "100px",
          right: "20px",
          width: "220px",
          background: "white",
          border: "1px solid #ccc",
          borderRadius: "6px",
          padding: "10px",
          fontSize: "12px",
          maxHeight: "300px",
          overflowY: "auto",
          fontFamily: "Arial",
        }}
      >
        <strong>Annotations</strong>

        {annotations.length === 0 && (
          <div style={{ marginTop: "8px" }}>No annotations yet</div>
        )}

        {annotations.map((note) => (
          <div
            key={note.id}
            style={{
              marginTop: "8px",
              padding: "6px",
              background: "#f5f5f5",
              cursor: "pointer",
              borderRadius: "4px",
            }}
            onClick={() => {
              const el = document.querySelector(
                `[data-annotator-id="${note.elementId}"]`,
              ) as HTMLElement;

              if (el) {
                el.style.outline = "2px solid red";
                el.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });

                setTimeout(() => {
                  el.style.outline = "";
                }, 2000);
              }
            }}
          >
            {note.content || "Empty note"}
          </div>
        ))}
      </div>

      {/* ---------- Sticky Notes ---------- */}
      {annotations.map((note) => (
        <div
          key={note.id}
          style={{
            position: "absolute",
            top: note.top,
            left: note.left,
            background: "yellow",
            padding: "8px",
            border: "1px solid #999",
            borderRadius: "4px",
            minWidth: "120px",
            fontSize: "12px",
          }}
        >
          <textarea
            placeholder="Write comment..."
            style={{
              width: "100%",
              border: "none",
              resize: "none",
              outline: "none",
              background: "transparent",
            }}
            value={note.content}
            onChange={(e) =>
              setAnnotations((prev) =>
                prev.map((n) =>
                  n.id === note.id ? { ...n, content: e.target.value } : n,
                ),
              )
            }
          />
        </div>
      ))}
    </>
  );
}

/* ---------- Mount React ---------- */

createRoot(container).render(<App />);
