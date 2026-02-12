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

function getCssPath(el: HTMLElement): string {
  const path: string[] = [];
  let current: HTMLElement | null = el;
  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let selector = current.nodeName.toLowerCase();
    if (current.id) {
      selector += `#${current.id}`;
      path.unshift(selector);
      break;
    } else {
      let sib = current,
        nth = 1;
      while (sib.previousElementSibling) {
        sib = sib.previousElementSibling as HTMLElement;
        if (sib.nodeName.toLowerCase() === selector) nth++;
      }
      if (nth > 1) selector += `:nth-of-type(${nth})`;
    }
    path.unshift(selector);
    current = current.parentElement;
  }
  return path.join(" > ");
}

/* ---------- Types ---------- */

type Annotation = {
  id: string;
  selector: string;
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
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      if (host.contains(target)) return;

      if (target.closest("[data-note-id]")) {
        e.stopPropagation();
        return;
      }

      if (isSelecting) {
        e.stopImmediatePropagation();
        e.preventDefault();

        const selector = getCssPath(target);
        const newNote: Annotation = {
          id: crypto.randomUUID(),
          selector,
          content: "",
        };

        setAnnotations((prev) => [...prev, newNote]);
        setIsSelecting(false);
      } else {
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [isSelecting]);

  useEffect(() => {
    annotations.forEach((note) => {
      const el = document.querySelector(note.selector) as HTMLElement | null;

      if (!el) return;

      if (el.querySelector(`[data-note-id="${note.id}"]`)) return;

      const noteDiv = document.createElement("div");
      noteDiv.setAttribute("data-note-id", note.id);

      noteDiv.style.position = "absolute";
      noteDiv.style.top = "0";
      noteDiv.style.right = "0";
      noteDiv.style.background = "yellow";
      noteDiv.style.padding = "6px";
      noteDiv.style.border = "1px solid #999";
      noteDiv.style.fontSize = "12px";
      noteDiv.style.zIndex = "9999";
      noteDiv.style.minWidth = "120px";

      const textarea = document.createElement("textarea");
      textarea.value = note.content;

      setTimeout(() => textarea.focus(), 10);

      textarea.addEventListener("click", (e) => e.stopPropagation());
      textarea.addEventListener("mousedown", (e) => e.stopPropagation());
      textarea.addEventListener("mouseup", (e) => e.stopPropagation());

      textarea.addEventListener("keydown", (e) => {
        e.stopPropagation();
      });
      textarea.placeholder = "Write comment...";
      textarea.style.width = "100%";
      textarea.style.border = "none";
      textarea.style.outline = "none";
      textarea.style.background = "transparent";
      textarea.style.resize = "none";
      textarea.addEventListener("click", (e) => {
        e.stopPropagation();
      });
      textarea.addEventListener("keydown", (e) => {
        e.stopPropagation();
      });
      textarea.addEventListener("input", (e) => {
        e.stopPropagation();
        const value = (e.target as HTMLTextAreaElement).value;
        setAnnotations((prev) =>
          prev.map((n) => (n.id === note.id ? { ...n, content: value } : n)),
        );
      });

      noteDiv.appendChild(textarea);

      const computedStyle = window.getComputedStyle(el);
      if (computedStyle.position === "static") {
        el.style.position = "relative";
      }

      el.appendChild(noteDiv);
    });
  }, [annotations]);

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
              const el = document.querySelector(note.selector) as HTMLElement;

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
    </>
  );
}

/* ---------- Mount React ---------- */

createRoot(container).render(<App />);
