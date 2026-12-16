"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type SignatureMethod = "draw" | "type" | "upload";

interface PlacedSignature {
  id: string;
  page: number; // 1-based
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
  kind: "signature" | "date";
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const uid = () => Math.random().toString(36).slice(2, 10);

const SIG_COLORS = [
  { name: "Black", hex: "#000000" },
  { name: "Blue", hex: "#1a3ec2" },
  { name: "Red", hex: "#c22020" },
];

const META = {
  title: "Sign PDF - Add Signature to PDF Free",
  description:
    "Sign PDF documents online for free. Draw, type, or upload your signature and place it anywhere on any page. No signup, no upload to server — everything runs in your browser.",
  keywords:
    "sign pdf, sign pdf online, e-signature pdf, add signature to pdf, pdf signature tool, sign document online free",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SignPdfPage() {
  /* ----- File / PDF state ----- */
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const renderScale = 2;

  /* ----- Signature creation ----- */
  const [showSigModal, setShowSigModal] = useState(false);
  const [sigMethod, setSigMethod] = useState<SignatureMethod>("draw");
  const [sigColor, setSigColor] = useState("#000000");
  const [typedName, setTypedName] = useState("");
  const [uploadedSigUrl, setUploadedSigUrl] = useState<string | null>(null);

  /* Draw canvas refs */
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  /* ----- Placed signatures ----- */
  const [signatures, setSignatures] = useState<PlacedSignature[]>([]);
  const [pendingSigUrl, setPendingSigUrl] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  /* ----- Download ----- */
  const [downloading, setDownloading] = useState(false);

  /* ----- Refs ----- */
  const canvasRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const pageDims = useRef<Map<number, { w: number; h: number }>>(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sigImageInputRef = useRef<HTMLInputElement>(null);

  /* Drag state */
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  /* Resize state */
  const resizeRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origW: number;
    origH: number;
    aspect: number;
  } | null>(null);

  /* ---------------------------------------------------------------- */
  /*  PDF Loading & Rendering                                          */
  /* ---------------------------------------------------------------- */

  const renderPdf = useCallback(
    async (data: ArrayBuffer) => {
      try {
        setLoading(true);
        setError("");
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

        const pdf = await pdfjs.getDocument({ data: data.slice(0) }).promise;
        setNumPages(pdf.numPages);

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: renderScale });

          const canvas = canvasRefs.current.get(i);
          if (!canvas) continue;
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = `${viewport.width / renderScale}px`;
          canvas.style.height = `${viewport.height / renderScale}px`;

          pageDims.current.set(i, {
            w: viewport.width / renderScale,
            h: viewport.height / renderScale,
          });

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await page.render({ canvas, viewport } as any).promise;
        }

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError(
          "Failed to load PDF. The file may be corrupted or password-protected."
        );
        setLoading(false);
      }
    },
    [renderScale]
  );

  /* ---------------------------------------------------------------- */
  /*  File Upload                                                      */
  /* ---------------------------------------------------------------- */

  const handleFile = useCallback(async (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      setError("File too large. Maximum size is 50 MB.");
      return;
    }
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }
    setPdfFile(file);
    setSignatures([]);
    setSelectedId(null);
    setError("");

    const data = await file.arrayBuffer();
    setPdfBytes(data);

    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
    const pdf = await pdfjs.getDocument({ data: data.slice(0) }).promise;
    setNumPages(pdf.numPages);
  }, []);

  /* Once numPages is set and canvases mount, render */
  useEffect(() => {
    if (pdfBytes && numPages > 0) {
      const t = setTimeout(() => renderPdf(pdfBytes), 50);
      return () => clearTimeout(t);
    }
  }, [pdfBytes, numPages, renderPdf]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  /* ---------------------------------------------------------------- */
  /*  Signature Drawing Canvas                                         */
  /* ---------------------------------------------------------------- */

  const initDrawCanvas = useCallback(
    (color: string) => {
      setTimeout(() => {
        const canvas = drawCanvasRef.current;
        if (!canvas) return;
        const parent = canvas.parentElement;
        if (parent) {
          canvas.width = parent.clientWidth - 4;
          canvas.height = 200;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.5;
        }
      }, 50);
    },
    []
  );

  useEffect(() => {
    if (showSigModal && sigMethod === "draw") {
      initDrawCanvas(sigColor);
    }
  }, [showSigModal, sigMethod, sigColor, initDrawCanvas]);

  const drawStart = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    let cx: number, cy: number;
    if ("touches" in e) {
      cx = e.touches[0].clientX;
      cy = e.touches[0].clientY;
    } else {
      cx = e.clientX;
      cy = e.clientY;
    }
    lastPosRef.current = { x: cx - rect.left, y: cy - rect.top };
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.strokeStyle = sigColor;
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    }
  };

  const drawMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawingRef.current) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    let cx: number, cy: number;
    if ("touches" in e) {
      e.preventDefault();
      cx = e.touches[0].clientX;
      cy = e.touches[0].clientY;
    } else {
      cx = e.clientX;
      cy = e.clientY;
    }
    const x = cx - rect.left;
    const y = cy - rect.top;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastPosRef.current = { x, y };
  };

  const drawEnd = () => {
    drawingRef.current = false;
  };

  const clearDrawCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Typed Signature to DataURL                                       */
  /* ---------------------------------------------------------------- */

  const renderTypedSignature = (): string | null => {
    if (!typedName.trim()) return null;
    const canvas = document.createElement("canvas");
    const fontSize = 48;
    canvas.height = fontSize + 24;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.font = `${fontSize}px cursive`;
    const metrics = ctx.measureText(typedName);
    canvas.width = Math.ceil(metrics.width) + 24;
    // Re-draw after resize
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px cursive`;
    ctx.fillStyle = sigColor;
    ctx.textBaseline = "middle";
    ctx.fillText(typedName, 12, canvas.height / 2);
    return canvas.toDataURL("image/png");
  };

  /* ---------------------------------------------------------------- */
  /*  Apply Signature (from modal)                                     */
  /* ---------------------------------------------------------------- */

  const applySignature = () => {
    let dataUrl: string | null = null;

    if (sigMethod === "draw") {
      const canvas = drawCanvasRef.current;
      if (!canvas) return;
      dataUrl = canvas.toDataURL("image/png");
    } else if (sigMethod === "type") {
      dataUrl = renderTypedSignature();
      if (!dataUrl) {
        setError("Please type your name first.");
        return;
      }
    } else if (sigMethod === "upload") {
      dataUrl = uploadedSigUrl;
      if (!dataUrl) {
        setError("Please upload a signature image first.");
        return;
      }
    }

    if (dataUrl) {
      setPendingSigUrl(dataUrl);
      setShowSigModal(false);
      setError("");
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Upload Signature Image                                           */
  /* ---------------------------------------------------------------- */

  const handleSigImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG or JPG).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedSigUrl(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  /* ---------------------------------------------------------------- */
  /*  Add Date Stamp                                                   */
  /* ---------------------------------------------------------------- */

  const addDateStamp = () => {
    const dateStr = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const canvas = document.createElement("canvas");
    const fontSize = 28;
    canvas.height = fontSize + 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.font = `${fontSize}px sans-serif`;
    const metrics = ctx.measureText(dateStr);
    canvas.width = Math.ceil(metrics.width) + 24;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px sans-serif`;
    ctx.fillStyle = "#000000";
    ctx.textBaseline = "middle";
    ctx.fillText(dateStr, 12, canvas.height / 2);
    const dataUrl = canvas.toDataURL("image/png");
    setPendingSigUrl(dataUrl);
  };

  /* ---------------------------------------------------------------- */
  /*  Place Signature on Page                                          */
  /* ---------------------------------------------------------------- */

  const handlePageClick = (
    e: React.MouseEvent<HTMLDivElement>,
    pageNum: number
  ) => {
    if (!pendingSigUrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const img = new Image();
    img.onload = () => {
      const aspect = img.width / img.height;
      const w = Math.min(200, img.width);
      const h = w / aspect;
      const sig: PlacedSignature = {
        id: uid(),
        page: pageNum,
        x: x - w / 2,
        y: y - h / 2,
        width: w,
        height: h,
        dataUrl: pendingSigUrl!,
        kind: "signature",
      };
      setSignatures((prev) => [...prev, sig]);
      setPendingSigUrl(null);
    };
    img.src = pendingSigUrl;
  };

  /* ---------------------------------------------------------------- */
  /*  Drag Signature                                                   */
  /* ---------------------------------------------------------------- */

  const startDrag = (
    e: React.MouseEvent,
    sig: PlacedSignature
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedId(sig.id);
    dragRef.current = {
      id: sig.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: sig.x,
      origY: sig.y,
    };

    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = ev.clientX - dragRef.current.startX;
      const dy = ev.clientY - dragRef.current.startY;
      setSignatures((prev) =>
        prev.map((s) =>
          s.id === dragRef.current!.id
            ? { ...s, x: dragRef.current!.origX + dx, y: dragRef.current!.origY + dy }
            : s
        )
      );
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /* ---------------------------------------------------------------- */
  /*  Resize Signature                                                 */
  /* ---------------------------------------------------------------- */

  const startResize = (
    e: React.MouseEvent,
    sig: PlacedSignature
  ) => {
    e.stopPropagation();
    e.preventDefault();
    resizeRef.current = {
      id: sig.id,
      startX: e.clientX,
      startY: e.clientY,
      origW: sig.width,
      origH: sig.height,
      aspect: sig.width / sig.height,
    };

    const onMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const dx = ev.clientX - resizeRef.current.startX;
      const newW = Math.max(40, resizeRef.current.origW + dx);
      const newH = newW / resizeRef.current.aspect;
      setSignatures((prev) =>
        prev.map((s) =>
          s.id === resizeRef.current!.id
            ? { ...s, width: newW, height: newH }
            : s
        )
      );
    };

    const onUp = () => {
      resizeRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /* ---------------------------------------------------------------- */
  /*  Delete Selected                                                  */
  /* ---------------------------------------------------------------- */

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    setSignatures((prev) => prev.filter((s) => s.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        const active = document.activeElement;
        if (
          active &&
          (active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            (active as HTMLElement).isContentEditable)
        )
          return;
        deleteSelected();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [deleteSelected]);

  /* ---------------------------------------------------------------- */
  /*  Download Signed PDF                                              */
  /* ---------------------------------------------------------------- */

  const downloadPdf = async () => {
    if (!pdfBytes) return;
    setDownloading(true);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.load(pdfBytes.slice(0));
      const pages = pdfDoc.getPages();

      for (const sig of signatures) {
        const pageIdx = sig.page - 1;
        if (pageIdx < 0 || pageIdx >= pages.length) continue;
        const pdfPage = pages[pageIdx];
        const { width: pdfW, height: pdfH } = pdfPage.getSize();
        const dims = pageDims.current.get(sig.page);
        if (!dims) continue;

        const scaleX = pdfW / dims.w;
        const scaleY = pdfH / dims.h;

        try {
          let imageEmbed;
          if (sig.dataUrl.includes("image/png")) {
            imageEmbed = await pdfDoc.embedPng(sig.dataUrl);
          } else {
            imageEmbed = await pdfDoc.embedJpg(sig.dataUrl);
          }
          pdfPage.drawImage(imageEmbed, {
            x: sig.x * scaleX,
            y: pdfH - sig.y * scaleY - sig.height * scaleY,
            width: sig.width * scaleX,
            height: sig.height * scaleY,
          });
        } catch (imgErr) {
          console.warn("Failed to embed signature:", imgErr);
        }
      }

      const finalBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(finalBytes)], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile
        ? pdfFile.name.replace(/\.pdf$/i, "") + "-signed.pdf"
        : "signed.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      setError("Failed to generate signed PDF. " + String(err));
    } finally {
      setDownloading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  JSX                                                              */
  /* ---------------------------------------------------------------- */

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Sign PDF - CalcTools",
    url: `${SITE_URL}/tools/sign-pdf`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: META.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-extrabold mb-2">{META.title}</h1>
        <p className="text-[var(--muted)] mb-6">
          Add your signature to any PDF — draw, type, or upload. Place
          signatures on any page, resize and reposition as needed. Everything
          runs locally in your browser.
        </p>

        {error && (
          <div className="result-card mb-4 p-3 border border-red-300 bg-red-50 text-red-700 rounded-lg">
            {error}
            <button className="ml-2 underline" onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}

        {/* Upload Area */}
        {!pdfFile && (
          <div
            className="tool-card flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-12 cursor-pointer hover:border-blue-400 transition"
            style={{ borderColor: "var(--card-border)" }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
            />
            <div className="text-5xl mb-4">📄</div>
            <p className="text-lg font-semibold mb-1">
              Drop a PDF here or click to upload
            </p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Max 50 MB &middot; Processed entirely in your browser
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent mb-3" />
            <p className="text-[var(--muted)]">Rendering PDF pages...</p>
          </div>
        )}

        {/* Toolbar + Pages */}
        {pdfFile && !loading && numPages > 0 && (
          <>
            {/* Toolbar */}
            <div className="tool-card mb-4 flex flex-wrap items-center gap-2 p-3">
              <button
                className="btn-primary text-sm px-3 py-2"
                onClick={() => {
                  setShowSigModal(true);
                  setSigMethod("draw");
                  setUploadedSigUrl(null);
                  setTypedName("");
                }}
              >
                ✒️ Create Signature
              </button>
              <button
                className="btn-primary text-sm px-3 py-2"
                style={{
                  background: "var(--card-bg)",
                  color: "var(--foreground)",
                  border: "1px solid var(--card-border)",
                }}
                onClick={addDateStamp}
              >
                📅 Add Date
              </button>
              <div className="flex-1" />
              {pendingSigUrl && (
                <span
                  className="text-sm px-3 py-1 rounded-full"
                  style={{
                    background: "var(--primary-light, #dbeafe)",
                    color: "var(--primary, #2563eb)",
                  }}
                >
                  Click on a page to place signature
                </span>
              )}
              {pendingSigUrl && (
                <button
                  className="text-sm px-3 py-2 rounded-lg"
                  style={{
                    background: "var(--card-bg)",
                    color: "var(--foreground)",
                    border: "1px solid var(--card-border)",
                  }}
                  onClick={() => setPendingSigUrl(null)}
                >
                  Cancel
                </button>
              )}
              {selectedId && (
                <button
                  className="text-sm px-3 py-2 rounded-lg bg-red-50 text-red-600 border border-red-200"
                  onClick={deleteSelected}
                >
                  🗑️ Delete
                </button>
              )}
              <button
                className="btn-primary text-sm px-4 py-2"
                onClick={downloadPdf}
                disabled={downloading || signatures.length === 0}
              >
                {downloading ? "⏳ Saving..." : "💾 Download Signed PDF"}
              </button>
              <button
                className="text-sm px-3 py-2 rounded-lg"
                style={{
                  background: "var(--card-bg)",
                  color: "var(--foreground)",
                  border: "1px solid var(--card-border)",
                }}
                onClick={() => {
                  setPdfFile(null);
                  setPdfBytes(null);
                  setNumPages(0);
                  setSignatures([]);
                  setSelectedId(null);
                  setPendingSigUrl(null);
                }}
              >
                📂 New PDF
              </button>
            </div>

            {/* Pages */}
            <div className="flex flex-col items-center gap-6">
              {Array.from({ length: numPages }, (_, i) => {
                const pageNum = i + 1;
                const pageSigs = signatures.filter(
                  (s) => s.page === pageNum
                );
                return (
                  <div
                    key={pageNum}
                    className="relative shadow-lg border rounded-lg overflow-hidden"
                    style={{
                      borderColor: "var(--card-border)",
                      background: "#fff",
                    }}
                  >
                    {/* PDF canvas */}
                    <canvas
                      ref={(el) => {
                        if (el) canvasRefs.current.set(pageNum, el);
                      }}
                    />

                    {/* Click overlay for placing signatures */}
                    <div
                      className="absolute inset-0"
                      style={{
                        cursor: pendingSigUrl ? "crosshair" : "default",
                      }}
                      onClick={(e) => handlePageClick(e, pageNum)}
                      onMouseDown={() => {
                        if (!pendingSigUrl) setSelectedId(null);
                      }}
                    >
                      {/* Rendered placed signatures */}
                      {pageSigs.map((sig) => {
                        const isSelected = selectedId === sig.id;
                        return (
                          <div
                            key={sig.id}
                            style={{
                              position: "absolute",
                              left: sig.x,
                              top: sig.y,
                              width: sig.width,
                              height: sig.height,
                              border: isSelected
                                ? "2px solid #2563eb"
                                : "2px solid transparent",
                              cursor: "move",
                              boxSizing: "border-box",
                              zIndex: isSelected ? 20 : 10,
                            }}
                            onMouseDown={(e) => startDrag(e, sig)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(sig.id);
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={sig.dataUrl}
                              alt="signature"
                              style={{
                                width: "100%",
                                height: "100%",
                                pointerEvents: "none",
                                userSelect: "none",
                              }}
                              draggable={false}
                            />
                            {/* Resize handle */}
                            {isSelected && (
                              <div
                                style={{
                                  position: "absolute",
                                  right: -5,
                                  bottom: -5,
                                  width: 12,
                                  height: 12,
                                  background: "#2563eb",
                                  borderRadius: 2,
                                  cursor: "nwse-resize",
                                }}
                                onMouseDown={(e) => startResize(e, sig)}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Page label */}
                    <div
                      className="text-center text-xs py-1"
                      style={{
                        color: "var(--muted)",
                        background: "var(--card-bg)",
                        borderTop: "1px solid var(--card-border)",
                      }}
                    >
                      Page {pageNum} of {numPages}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Signature Creation Modal */}
        {showSigModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.5)" }}
            onClick={() => setShowSigModal(false)}
          >
            <div
              className="tool-card w-full max-w-lg mx-4 p-6"
              style={{
                background: "var(--card-bg, #fff)",
                maxHeight: "90vh",
                overflowY: "auto",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold mb-4">Create Signature</h3>

              {/* Method tabs */}
              <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ background: "var(--muted-bg, #f3f4f6)" }}>
                {(["draw", "type", "upload"] as SignatureMethod[]).map(
                  (method) => (
                    <button
                      key={method}
                      className="flex-1 py-2 px-3 rounded-md text-sm font-medium transition"
                      style={{
                        background:
                          sigMethod === method
                            ? "var(--card-bg, #fff)"
                            : "transparent",
                        boxShadow:
                          sigMethod === method
                            ? "0 1px 3px rgba(0,0,0,0.1)"
                            : "none",
                        color:
                          sigMethod === method
                            ? "var(--foreground)"
                            : "var(--muted)",
                      }}
                      onClick={() => setSigMethod(method)}
                    >
                      {method === "draw"
                        ? "✏️ Draw"
                        : method === "type"
                        ? "⌨️ Type"
                        : "📁 Upload"}
                    </button>
                  )
                )}
              </div>

              {/* Color picker */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-sm font-medium">Color:</span>
                {SIG_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    className="w-7 h-7 rounded-full border-2 transition"
                    style={{
                      background: c.hex,
                      borderColor:
                        sigColor === c.hex ? "#2563eb" : "var(--card-border)",
                      transform: sigColor === c.hex ? "scale(1.15)" : "scale(1)",
                    }}
                    onClick={() => setSigColor(c.hex)}
                    title={c.name}
                  />
                ))}
              </div>

              {/* Draw method */}
              {sigMethod === "draw" && (
                <div>
                  <div
                    className="border rounded-lg overflow-hidden mb-3"
                    style={{ borderColor: "var(--card-border)" }}
                  >
                    <canvas
                      ref={drawCanvasRef}
                      style={{ cursor: "crosshair", display: "block", width: "100%" }}
                      onMouseDown={drawStart}
                      onMouseMove={drawMove}
                      onMouseUp={drawEnd}
                      onMouseLeave={drawEnd}
                      onTouchStart={drawStart}
                      onTouchMove={drawMove}
                      onTouchEnd={drawEnd}
                    />
                  </div>
                  <button
                    className="text-sm px-3 py-1 rounded-lg mb-3"
                    style={{
                      background: "var(--card-bg)",
                      border: "1px solid var(--card-border)",
                      color: "var(--foreground)",
                    }}
                    onClick={clearDrawCanvas}
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* Type method */}
              {sigMethod === "type" && (
                <div className="mb-3">
                  <input
                    type="text"
                    className="input-field w-full mb-3"
                    placeholder="Type your name..."
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    autoFocus
                  />
                  {typedName && (
                    <div
                      className="border rounded-lg p-4 text-center"
                      style={{
                        borderColor: "var(--card-border)",
                        fontFamily: "cursive",
                        fontSize: "36px",
                        color: sigColor,
                        background: "#fff",
                      }}
                    >
                      {typedName}
                    </div>
                  )}
                </div>
              )}

              {/* Upload method */}
              {sigMethod === "upload" && (
                <div className="mb-3">
                  <input
                    ref={sigImageInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    className="hidden"
                    onChange={handleSigImageUpload}
                  />
                  <button
                    className="input-field w-full text-center py-4 cursor-pointer"
                    onClick={() => sigImageInputRef.current?.click()}
                  >
                    {uploadedSigUrl
                      ? "Change image..."
                      : "Click to upload signature image (PNG/JPG)"}
                  </button>
                  {uploadedSigUrl && (
                    <div className="mt-3 text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={uploadedSigUrl}
                        alt="Uploaded signature"
                        style={{
                          maxHeight: 120,
                          maxWidth: "100%",
                          margin: "0 auto",
                          border: "1px solid var(--card-border)",
                          borderRadius: 8,
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Modal actions */}
              <div className="flex justify-end gap-2 mt-4">
                <button
                  className="text-sm px-4 py-2 rounded-lg"
                  style={{
                    background: "var(--card-bg)",
                    border: "1px solid var(--card-border)",
                    color: "var(--foreground)",
                  }}
                  onClick={() => setShowSigModal(false)}
                >
                  Cancel
                </button>
                <button className="btn-primary text-sm px-4 py-2" onClick={applySignature}>
                  Apply Signature
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SEO Content */}
        <div className="ad-placeholder my-8">Advertisement</div>

        <div className="tool-card mt-8">
          <h2 className="text-xl font-bold mb-4">
            Free Online PDF Signature Tool — Sign Documents in Your Browser
          </h2>
          <div
            className="prose max-w-none text-sm leading-relaxed"
            style={{ color: "var(--muted)" }}
          >
            <p className="mb-3">
              {SITE_NAME}&apos;s Sign PDF tool lets you add electronic
              signatures to any PDF document completely free, right in your
              browser. Whether you need to sign a contract, initial a form,
              approve a document, or add a dated signature to official
              paperwork, this tool handles it all with zero software
              installation and no account creation required. Your PDF files
              never leave your computer — everything is processed locally using
              JavaScript, ensuring total privacy and security.
            </p>
            <p className="mb-3">
              <strong>Three Signature Methods:</strong> Choose the method that
              works best for you. <em>Draw</em> your signature freehand using
              your mouse, trackpad, or touchscreen — perfect for creating a
              natural-looking handwritten signature. <em>Type</em> your name
              and have it rendered in an elegant cursive font for a clean,
              professional look. Or <em>Upload</em> a PNG or JPG image of your
              existing signature for maximum authenticity. All three methods
              support color selection with black, blue, and red ink options.
            </p>
            <p className="mb-3">
              <strong>Place Signatures Anywhere:</strong> After creating your
              signature, simply click on any page of your PDF to place it
              exactly where you want. The signature appears as a floating
              element that you can drag to reposition and resize using the
              corner handle. Place multiple signatures on the same page or
              across different pages — add your full signature on one line,
              initials on another, and a date stamp wherever needed. Each
              placed signature can be independently moved, resized, or deleted.
            </p>
            <p className="mb-3">
              <strong>Date Stamp Feature:</strong> Click the &quot;Add
              Date&quot; button to generate a date stamp with today&apos;s date
              formatted in a clear, readable style. Place it next to your
              signature to document when the signing occurred. This is
              especially useful for contracts, agreements, and any legal
              documents that require both a signature and a date.
            </p>
            <p className="mb-3">
              <strong>How It Works Under the Hood:</strong> This tool uses
              <em> pdfjs-dist</em> (by Mozilla) to render each page of your PDF
              to a high-resolution HTML canvas. When you create a signature
              (drawn, typed, or uploaded), it is converted to a PNG data URL.
              After you place signatures on pages and click Download,{" "}
              <em>pdf-lib</em> loads the original PDF and embeds each signature
              image at the correct coordinates with proper Y-axis flipping
              (PDF uses a bottom-left origin system while screen coordinates use
              top-left). The result is a standards-compliant PDF file that
              opens perfectly in any PDF viewer — Adobe Acrobat, Chrome, Preview,
              and more.
            </p>
            <p className="mb-3">
              <strong>Complete Privacy:</strong> Unlike many online signature
              services that require account creation, store your documents on
              their servers, or add watermarks to free tier users, {SITE_NAME}
              &apos;s Sign PDF runs entirely client-side. Your PDF is read
              directly from your local file system into browser memory, edited
              in-memory, and downloaded back to your computer. No data is ever
              transmitted to any server. This makes it safe for signing
              sensitive documents like employment contracts, NDAs, tax forms,
              rental agreements, and medical consent forms.
            </p>
            <p>
              <strong>Key Features:</strong> Drag-and-drop PDF upload, three
              signature creation methods (draw, type, upload), black/blue/red
              ink colors, click-to-place on any page, drag to reposition,
              corner handle to resize with locked aspect ratio, date stamp
              button, delete key to remove signatures, support for multiple
              signatures per document, and instant download of the signed PDF.
              Works on Chrome, Firefox, Edge, and Safari. No watermarks, no
              file size limits beyond 50 MB, no usage restrictions. Sign as
              many PDFs as you need, completely free.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
