"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import "./editor.css";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ToolMode =
  | "select"
  | "text"
  | "image"
  | "draw"
  | "shape"
  | "whiteout"
  | "sign";

type ShapeKind = "rect" | "circle" | "line" | "arrow";

interface BaseElement {
  id: string;
  page: number; // 1-based
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TextElement extends BaseElement {
  type: "text";
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  bold: boolean;
  italic: boolean;
}

interface ImageElement extends BaseElement {
  type: "image";
  dataUrl: string;
}

interface DrawingElement extends BaseElement {
  type: "drawing";
  dataUrl: string; // PNG of the drawing canvas
}

interface ShapeElement extends BaseElement {
  type: "shape";
  shapeKind: ShapeKind;
  strokeColor: string;
  fillColor: string;
  strokeWidth: number;
}

interface WhiteoutElement extends BaseElement {
  type: "whiteout";
}

interface SignatureElement extends BaseElement {
  type: "signature";
  dataUrl: string;
}

type EditorElement =
  | TextElement
  | ImageElement
  | DrawingElement
  | ShapeElement
  | WhiteoutElement
  | SignatureElement;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const uid = () => Math.random().toString(36).slice(2, 10);

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5];

const META = {
  title: "PDF Editor - Edit PDFs Online Free",
  description:
    "Free online PDF editor. Add text, images, shapes, signatures, and annotations to any PDF. No signup, no upload to server — everything runs in your browser.",
  keywords:
    "pdf editor online, edit pdf free, pdf editor no signup, add text to pdf, edit pdf online free, pdf annotation tool, sign pdf online",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function PdfEditorPage() {
  /* ----- File / PDF state ----- */
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [renderScale] = useState(2); // retina

  /* ----- Tool state ----- */
  const [activeTool, setActiveTool] = useState<ToolMode>("select");
  const [elements, setElements] = useState<EditorElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<EditorElement[][]>([[]]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [showSidebar, setShowSidebar] = useState(true);
  const [downloading, setDownloading] = useState(false);

  /* Text options */
  const [textFontSize, setTextFontSize] = useState(16);
  const [textFontFamily, setTextFontFamily] = useState("Helvetica");
  const [textColor, setTextColor] = useState("#000000");
  const [textBold, setTextBold] = useState(false);
  const [textItalic, setTextItalic] = useState(false);

  /* Draw options */
  const [penColor, setPenColor] = useState("#000000");
  const [penSize, setPenSize] = useState(3);
  const [eraserMode, setEraserMode] = useState(false);

  /* Shape options */
  const [shapeKind, setShapeKind] = useState<ShapeKind>("rect");
  const [shapeStroke, setShapeStroke] = useState("#000000");
  const [shapeFill, setShapeFill] = useState("transparent");
  const [shapeStrokeWidth, setShapeStrokeWidth] = useState(2);

  /* Image to place */
  const [pendingImage, setPendingImage] = useState<string | null>(null);

  /* Signature modal */
  const [showSignModal, setShowSignModal] = useState(false);
  const [pendingSignature, setPendingSignature] = useState<string | null>(null);
  const signCanvasRef = useRef<HTMLCanvasElement>(null);
  const signDrawing = useRef(false);
  const signLastPos = useRef({ x: 0, y: 0 });

  /* Refs */
  const canvasRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const pageCanvasArea = useRef<HTMLDivElement>(null);
  const drawCanvasRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const drawingRef = useRef(false);
  const drawLastPos = useRef({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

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
  } | null>(null);

  /* Shape draw state */
  const shapeDrawRef = useRef<{
    page: number;
    startX: number;
    startY: number;
  } | null>(null);

  /* Page dimensions (in CSS pixels at current zoom) */
  const pageDims = useRef<Map<number, { w: number; h: number }>>(new Map());

  /* ---------------------------------------------------------------- */
  /*  History helpers                                                   */
  /* ---------------------------------------------------------------- */

  const pushHistory = useCallback(
    (newElements: EditorElement[]) => {
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIdx + 1);
        const next = [...trimmed, newElements];
        return next;
      });
      setHistoryIdx((prev) => prev + 1);
      setElements(newElements);
    },
    [historyIdx]
  );

  const undo = useCallback(() => {
    if (historyIdx <= 0) return;
    const newIdx = historyIdx - 1;
    setHistoryIdx(newIdx);
    setElements(history[newIdx]);
    setSelectedId(null);
  }, [historyIdx, history]);

  const redo = useCallback(() => {
    if (historyIdx >= history.length - 1) return;
    const newIdx = historyIdx + 1;
    setHistoryIdx(newIdx);
    setElements(history[newIdx]);
    setSelectedId(null);
  }, [historyIdx, history]);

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

          // pdfjs-dist v6 render API
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await page.render({ canvas, viewport } as any).promise;
        }

        // Render thumbnails
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const thumbScale = 0.3;
          const viewport = page.getViewport({ scale: thumbScale });
          const thumbId = `thumb-${i}`;
          const thumbCanvas = document.getElementById(
            thumbId
          ) as HTMLCanvasElement;
          if (!thumbCanvas) continue;
          thumbCanvas.width = viewport.width;
          thumbCanvas.height = viewport.height;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await page.render({ canvas: thumbCanvas, viewport } as any).promise;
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

  /* Re-render when zoom changes (re-read the bytes) */
  useEffect(() => {
    if (!pdfBytes || numPages === 0) return;
    // We only re-render at the CSS level via transform
  }, [zoom, pdfBytes, numPages]);

  /* ---------------------------------------------------------------- */
  /*  File Upload                                                      */
  /* ---------------------------------------------------------------- */

  const handleFile = useCallback(
    async (file: File) => {
      if (file.size > 50 * 1024 * 1024) {
        setError("File too large. Maximum size is 50 MB.");
        return;
      }
      if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
        setError("Please upload a PDF file.");
        return;
      }
      setPdfFile(file);
      setElements([]);
      setHistory([[]]);
      setHistoryIdx(0);
      setSelectedId(null);
      setError("");

      const data = await file.arrayBuffer();
      setPdfBytes(data);

      // We need to wait for canvases to mount, then render
      // Using a small timeout for DOM to update with new page count
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
      const pdf = await pdfjs.getDocument({ data: data.slice(0) }).promise;
      setNumPages(pdf.numPages);
    },
    []
  );

  /* Once numPages is set and canvases mount, render */
  useEffect(() => {
    if (pdfBytes && numPages > 0) {
      // Small delay for canvases to mount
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
  /*  Drawing on pages                                                 */
  /* ---------------------------------------------------------------- */

  const getDrawCtx = (pageNum: number) => {
    const c = drawCanvasRefs.current.get(pageNum);
    if (!c) return null;
    return c.getContext("2d");
  };

  const initDrawCanvas = (pageNum: number, canvas: HTMLCanvasElement) => {
    drawCanvasRefs.current.set(pageNum, canvas);
    const dims = pageDims.current.get(pageNum);
    if (dims) {
      canvas.width = dims.w * renderScale;
      canvas.height = dims.h * renderScale;
      canvas.style.width = `${dims.w}px`;
      canvas.style.height = `${dims.h}px`;
    }
  };

  const drawStart = (
    e: React.MouseEvent | React.TouchEvent,
    pageNum: number
  ) => {
    if (activeTool !== "draw") return;
    const canvas = drawCanvasRefs.current.get(pageNum);
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX: number, clientY: number;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    drawingRef.current = true;
    drawLastPos.current = {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };

    const ctx = getDrawCtx(pageNum);
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (eraserMode) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = penSize * renderScale * 3;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penSize * renderScale;
    }
    ctx.beginPath();
    ctx.moveTo(drawLastPos.current.x, drawLastPos.current.y);
  };

  const drawMove = (
    e: React.MouseEvent | React.TouchEvent,
    pageNum: number
  ) => {
    if (!drawingRef.current || activeTool !== "draw") return;
    const canvas = drawCanvasRefs.current.get(pageNum);
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX: number, clientY: number;
    if ("touches" in e) {
      e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const ctx = getDrawCtx(pageNum);
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
    drawLastPos.current = { x, y };
  };

  const drawEnd = (pageNum: number) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const ctx = getDrawCtx(pageNum);
    if (ctx) {
      ctx.closePath();
      ctx.globalCompositeOperation = "source-over";
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Element interactions                                             */
  /* ---------------------------------------------------------------- */

  const addTextAtPosition = (pageNum: number, x: number, y: number) => {
    const el: TextElement = {
      id: uid(),
      type: "text",
      page: pageNum,
      x,
      y,
      width: 150,
      height: 30,
      text: "Edit text",
      fontSize: textFontSize,
      fontFamily: textFontFamily,
      color: textColor,
      bold: textBold,
      italic: textItalic,
    };
    const newElements = [...elements, el];
    pushHistory(newElements);
    setSelectedId(el.id);
    setActiveTool("select");
  };

  const addImageAtPosition = (pageNum: number, x: number, y: number) => {
    if (!pendingImage) return;
    const el: ImageElement = {
      id: uid(),
      type: "image",
      page: pageNum,
      x,
      y,
      width: 150,
      height: 150,
      dataUrl: pendingImage,
    };
    const newElements = [...elements, el];
    pushHistory(newElements);
    setSelectedId(el.id);
    setPendingImage(null);
    setActiveTool("select");
  };

  const addSignatureAtPosition = (pageNum: number, x: number, y: number) => {
    if (!pendingSignature) return;
    const el: SignatureElement = {
      id: uid(),
      type: "signature",
      page: pageNum,
      x,
      y,
      width: 180,
      height: 60,
      dataUrl: pendingSignature,
    };
    const newElements = [...elements, el];
    pushHistory(newElements);
    setSelectedId(el.id);
    setPendingSignature(null);
    setActiveTool("select");
  };

  const handlePageClick = (
    e: React.MouseEvent,
    pageNum: number
  ) => {
    if (activeTool === "select") {
      setSelectedId(null);
      return;
    }

    const wrapper = (e.currentTarget as HTMLElement);
    const rect = wrapper.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;

    if (activeTool === "text") {
      addTextAtPosition(pageNum, x, y);
    } else if (activeTool === "image" && pendingImage) {
      addImageAtPosition(pageNum, x, y);
    } else if (activeTool === "sign" && pendingSignature) {
      addSignatureAtPosition(pageNum, x, y);
    } else if (activeTool === "whiteout") {
      // Start whiteout shape draw
      shapeDrawRef.current = { page: pageNum, startX: x, startY: y };
    }
  };

  const handlePageMouseDown = (
    e: React.MouseEvent,
    pageNum: number
  ) => {
    if (activeTool === "shape" || activeTool === "whiteout") {
      const wrapper = e.currentTarget as HTMLElement;
      const rect = wrapper.getBoundingClientRect();
      const x = (e.clientX - rect.left) / zoom;
      const y = (e.clientY - rect.top) / zoom;
      shapeDrawRef.current = { page: pageNum, startX: x, startY: y };
      e.preventDefault();
    }
  };

  const handlePageMouseUp = (
    e: React.MouseEvent,
    pageNum: number
  ) => {
    if (!shapeDrawRef.current) return;
    if (shapeDrawRef.current.page !== pageNum) return;

    const wrapper = e.currentTarget as HTMLElement;
    const rect = wrapper.getBoundingClientRect();
    const endX = (e.clientX - rect.left) / zoom;
    const endY = (e.clientY - rect.top) / zoom;
    const { startX, startY } = shapeDrawRef.current;
    const w = Math.abs(endX - startX);
    const h = Math.abs(endY - startY);

    if (w < 5 && h < 5) {
      shapeDrawRef.current = null;
      return;
    }

    const x = Math.min(startX, endX);
    const y = Math.min(startY, endY);

    if (activeTool === "whiteout") {
      const el: WhiteoutElement = {
        id: uid(),
        type: "whiteout",
        page: pageNum,
        x,
        y,
        width: w,
        height: h,
      };
      pushHistory([...elements, el]);
    } else if (activeTool === "shape") {
      const el: ShapeElement = {
        id: uid(),
        type: "shape",
        shapeKind,
        page: pageNum,
        x,
        y,
        width: w,
        height: h,
        strokeColor: shapeStroke,
        fillColor: shapeFill,
        strokeWidth: shapeStrokeWidth,
      };
      pushHistory([...elements, el]);
    }

    shapeDrawRef.current = null;
  };

  /* Element drag */
  const startDrag = (e: React.MouseEvent, elId: string) => {
    if (activeTool !== "select") return;
    e.stopPropagation();
    setSelectedId(elId);
    const el = elements.find((el) => el.id === elId);
    if (!el) return;
    dragRef.current = {
      id: elId,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    };

    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = (ev.clientX - dragRef.current.startX) / zoom;
      const dy = (ev.clientY - dragRef.current.startY) / zoom;
      setElements((prev) =>
        prev.map((el) =>
          el.id === dragRef.current!.id
            ? { ...el, x: dragRef.current!.origX + dx, y: dragRef.current!.origY + dy }
            : el
        )
      );
    };

    const onUp = () => {
      if (dragRef.current) {
        // Push to history
        setElements((prev) => {
          pushHistory(prev);
          return prev;
        });
      }
      dragRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /* Element resize */
  const startResize = (e: React.MouseEvent, elId: string) => {
    e.stopPropagation();
    e.preventDefault();
    const el = elements.find((el) => el.id === elId);
    if (!el) return;
    resizeRef.current = {
      id: elId,
      startX: e.clientX,
      startY: e.clientY,
      origW: el.width,
      origH: el.height,
    };

    const onMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const dx = (ev.clientX - resizeRef.current.startX) / zoom;
      const dy = (ev.clientY - resizeRef.current.startY) / zoom;
      setElements((prev) =>
        prev.map((el) =>
          el.id === resizeRef.current!.id
            ? {
                ...el,
                width: Math.max(20, resizeRef.current!.origW + dx),
                height: Math.max(20, resizeRef.current!.origH + dy),
              }
            : el
        )
      );
    };

    const onUp = () => {
      if (resizeRef.current) {
        setElements((prev) => {
          pushHistory(prev);
          return prev;
        });
      }
      resizeRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    const newElements = elements.filter((el) => el.id !== selectedId);
    pushHistory(newElements);
    setSelectedId(null);
  }, [selectedId, elements, pushHistory]);

  /* Keyboard shortcuts */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        // Only delete if not editing text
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
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [deleteSelected, undo, redo]);

  /* ---------------------------------------------------------------- */
  /*  Image upload for placement                                       */
  /* ---------------------------------------------------------------- */

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPendingImage(ev.target?.result as string);
      setActiveTool("image");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  /* ---------------------------------------------------------------- */
  /*  Signature modal                                                  */
  /* ---------------------------------------------------------------- */

  const openSignModal = () => {
    setShowSignModal(true);
    setTimeout(() => {
      const canvas = signCanvasRef.current;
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
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2;
      }
    }, 100);
  };

  const signStart = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    signDrawing.current = true;
    const rect = canvas.getBoundingClientRect();
    let cx: number, cy: number;
    if ("touches" in e) {
      cx = e.touches[0].clientX;
      cy = e.touches[0].clientY;
    } else {
      cx = e.clientX;
      cy = e.clientY;
    }
    signLastPos.current = {
      x: cx - rect.left,
      y: cy - rect.top,
    };
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(signLastPos.current.x, signLastPos.current.y);
    }
  };

  const signMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!signDrawing.current) return;
    const canvas = signCanvasRef.current;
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
    signLastPos.current = { x, y };
  };

  const signEnd = () => {
    signDrawing.current = false;
  };

  const clearSignature = () => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  const applySignature = () => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    setPendingSignature(dataUrl);
    setShowSignModal(false);
    setActiveTool("sign");
  };

  /* ---------------------------------------------------------------- */
  /*  Update element text                                              */
  /* ---------------------------------------------------------------- */

  const updateElementText = (id: string, text: string) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id && el.type === "text" ? { ...el, text } : el))
    );
  };

  /* ---------------------------------------------------------------- */
  /*  Download edited PDF                                              */
  /* ---------------------------------------------------------------- */

  const downloadPdf = async () => {
    if (!pdfBytes) return;
    setDownloading(true);

    try {
      const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.load(pdfBytes.slice(0));
      const pages = pdfDoc.getPages();

      // Embed fonts
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const helveticaOblique = await pdfDoc.embedFont(
        StandardFonts.HelveticaOblique
      );
      const helveticaBoldOblique = await pdfDoc.embedFont(
        StandardFonts.HelveticaBoldOblique
      );
      const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      const timesRomanBold = await pdfDoc.embedFont(
        StandardFonts.TimesRomanBold
      );
      const timesRomanItalic = await pdfDoc.embedFont(
        StandardFonts.TimesRomanItalic
      );
      const timesRomanBoldItalic = await pdfDoc.embedFont(
        StandardFonts.TimesRomanBoldItalic
      );
      const courier = await pdfDoc.embedFont(StandardFonts.Courier);
      const courierBold = await pdfDoc.embedFont(StandardFonts.CourierBold);
      const courierOblique = await pdfDoc.embedFont(
        StandardFonts.CourierOblique
      );
      const courierBoldOblique = await pdfDoc.embedFont(
        StandardFonts.CourierBoldOblique
      );

      const getFont = (family: string, bold: boolean, italic: boolean) => {
        if (family === "Courier") {
          if (bold && italic) return courierBoldOblique;
          if (bold) return courierBold;
          if (italic) return courierOblique;
          return courier;
        }
        if (family === "Times") {
          if (bold && italic) return timesRomanBoldItalic;
          if (bold) return timesRomanBold;
          if (italic) return timesRomanItalic;
          return timesRoman;
        }
        // Helvetica default
        if (bold && italic) return helveticaBoldOblique;
        if (bold) return helveticaBold;
        if (italic) return helveticaOblique;
        return helvetica;
      };

      const hexToRgb = (hex: string) => {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        return rgb(r, g, b);
      };

      for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
        const pdfPage = pages[pageIdx];
        const { width: pdfW, height: pdfH } = pdfPage.getSize();
        const pageNum = pageIdx + 1;
        const dims = pageDims.current.get(pageNum);
        if (!dims) continue;

        const scaleX = pdfW / dims.w;
        const scaleY = pdfH / dims.h;

        const pageElements = elements.filter((el) => el.page === pageNum);

        for (const el of pageElements) {
          if (el.type === "text") {
            const pdfX = el.x * scaleX;
            const pdfY = pdfH - el.y * scaleY - (el.fontSize * scaleY);
            const font = getFont(el.fontFamily, el.bold, el.italic);
            const lines = el.text.split("\n");
            const lineHeight = el.fontSize * scaleY * 1.2;
            lines.forEach((line, li) => {
              pdfPage.drawText(line, {
                x: pdfX,
                y: pdfY - li * lineHeight,
                size: el.fontSize * scaleY,
                font,
                color: hexToRgb(el.color),
              });
            });
          } else if (el.type === "whiteout") {
            pdfPage.drawRectangle({
              x: el.x * scaleX,
              y: pdfH - el.y * scaleY - el.height * scaleY,
              width: el.width * scaleX,
              height: el.height * scaleY,
              color: rgb(1, 1, 1),
              borderWidth: 0,
            });
          } else if (el.type === "shape") {
            const x = el.x * scaleX;
            const y = pdfH - el.y * scaleY - el.height * scaleY;
            const w = el.width * scaleX;
            const h = el.height * scaleY;
            const stroke = hexToRgb(el.strokeColor);
            const hasFill =
              el.fillColor && el.fillColor !== "transparent";
            const fill = hasFill ? hexToRgb(el.fillColor) : undefined;

            if (el.shapeKind === "rect") {
              pdfPage.drawRectangle({
                x,
                y,
                width: w,
                height: h,
                borderColor: stroke,
                borderWidth: el.strokeWidth,
                color: fill,
              });
            } else if (el.shapeKind === "circle") {
              pdfPage.drawEllipse({
                x: x + w / 2,
                y: y + h / 2,
                xScale: w / 2,
                yScale: h / 2,
                borderColor: stroke,
                borderWidth: el.strokeWidth,
                color: fill,
              });
            } else if (el.shapeKind === "line" || el.shapeKind === "arrow") {
              pdfPage.drawLine({
                start: { x, y: y + h },
                end: { x: x + w, y },
                thickness: el.strokeWidth,
                color: stroke,
              });
            }
          } else if (
            el.type === "image" ||
            el.type === "signature"
          ) {
            try {
              const dataUrl = el.dataUrl;
              let imageEmbed;
              if (dataUrl.includes("image/png")) {
                imageEmbed = await pdfDoc.embedPng(dataUrl);
              } else {
                imageEmbed = await pdfDoc.embedJpg(dataUrl);
              }
              pdfPage.drawImage(imageEmbed, {
                x: el.x * scaleX,
                y: pdfH - el.y * scaleY - el.height * scaleY,
                width: el.width * scaleX,
                height: el.height * scaleY,
              });
            } catch (imgErr) {
              console.warn("Failed to embed image:", imgErr);
            }
          }
        }

        // Embed drawing canvas as image
        const drawCanvas = drawCanvasRefs.current.get(pageNum);
        if (drawCanvas) {
          // Check if canvas has any drawing
          const ctx = drawCanvas.getContext("2d");
          if (ctx) {
            const imageData = ctx.getImageData(
              0,
              0,
              drawCanvas.width,
              drawCanvas.height
            );
            let hasContent = false;
            for (let i = 3; i < imageData.data.length; i += 4) {
              if (imageData.data[i] > 0) {
                hasContent = true;
                break;
              }
            }
            if (hasContent) {
              try {
                const drawPng = drawCanvas.toDataURL("image/png");
                const drawImage = await pdfDoc.embedPng(drawPng);
                pdfPage.drawImage(drawImage, {
                  x: 0,
                  y: 0,
                  width: pdfW,
                  height: pdfH,
                });
              } catch (drawErr) {
                console.warn("Failed to embed drawing:", drawErr);
              }
            }
          }
        }
      }

      const finalBytes = await pdfDoc.save();
      const blob = new Blob([finalBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile
        ? pdfFile.name.replace(/\.pdf$/i, "") + "-edited.pdf"
        : "edited.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      setError("Failed to generate edited PDF. " + String(err));
    } finally {
      setDownloading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render helpers                                                   */
  /* ---------------------------------------------------------------- */

  const renderElement = (el: EditorElement) => {
    const isSelected = selectedId === el.id;
    const style: React.CSSProperties = {
      left: el.x * zoom,
      top: el.y * zoom,
      width: el.width * zoom,
      height: el.type === "text" ? "auto" : el.height * zoom,
      minHeight: el.type === "text" ? 20 * zoom : undefined,
      transform: `scale(1)`,
    };

    if (el.type === "text") {
      return (
        <div
          key={el.id}
          className={`pdf-element pdf-text-element ${isSelected ? "selected" : ""}`}
          style={{
            ...style,
            fontSize: el.fontSize * zoom,
            fontFamily:
              el.fontFamily === "Courier"
                ? "Courier, monospace"
                : el.fontFamily === "Times"
                  ? "Times New Roman, serif"
                  : "Helvetica, Arial, sans-serif",
            color: el.color,
            fontWeight: el.bold ? "bold" : "normal",
            fontStyle: el.italic ? "italic" : "normal",
          }}
          contentEditable
          suppressContentEditableWarning
          onMouseDown={(e) => startDrag(e, el.id)}
          onBlur={(e) => {
            updateElementText(el.id, e.currentTarget.textContent || "");
          }}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(el.id);
          }}
        >
          {el.text}
        </div>
      );
    }

    if (el.type === "image" || el.type === "signature") {
      return (
        <div
          key={el.id}
          className={`pdf-element pdf-image-element ${isSelected ? "selected" : ""}`}
          style={style}
          onMouseDown={(e) => startDrag(e, el.id)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(el.id);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={el.dataUrl} alt="" draggable={false} />
          {isSelected && (
            <div
              className="pdf-resize-handle"
              onMouseDown={(e) => startResize(e, el.id)}
            />
          )}
        </div>
      );
    }

    if (el.type === "whiteout") {
      return (
        <div
          key={el.id}
          className={`pdf-element ${isSelected ? "selected" : ""}`}
          style={{ ...style, background: "#ffffff" }}
          onMouseDown={(e) => startDrag(e, el.id)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(el.id);
          }}
        >
          {isSelected && (
            <div
              className="pdf-resize-handle"
              onMouseDown={(e) => startResize(e, el.id)}
            />
          )}
        </div>
      );
    }

    if (el.type === "shape") {
      const sw = el.strokeWidth;
      return (
        <div
          key={el.id}
          className={`pdf-element pdf-shape-element ${isSelected ? "selected" : ""}`}
          style={style}
          onMouseDown={(e) => startDrag(e, el.id)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(el.id);
          }}
        >
          <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${el.width} ${el.height}`}
            style={{ overflow: "visible" }}
          >
            {el.shapeKind === "rect" && (
              <rect
                x={sw / 2}
                y={sw / 2}
                width={el.width - sw}
                height={el.height - sw}
                stroke={el.strokeColor}
                strokeWidth={sw}
                fill={el.fillColor === "transparent" ? "none" : el.fillColor}
              />
            )}
            {el.shapeKind === "circle" && (
              <ellipse
                cx={el.width / 2}
                cy={el.height / 2}
                rx={el.width / 2 - sw / 2}
                ry={el.height / 2 - sw / 2}
                stroke={el.strokeColor}
                strokeWidth={sw}
                fill={el.fillColor === "transparent" ? "none" : el.fillColor}
              />
            )}
            {el.shapeKind === "line" && (
              <line
                x1={0}
                y1={el.height}
                x2={el.width}
                y2={0}
                stroke={el.strokeColor}
                strokeWidth={sw}
              />
            )}
            {el.shapeKind === "arrow" && (
              <>
                <line
                  x1={0}
                  y1={el.height}
                  x2={el.width}
                  y2={0}
                  stroke={el.strokeColor}
                  strokeWidth={sw}
                />
                <polygon
                  points={`${el.width},0 ${el.width - 12},${4} ${el.width - 4},${12}`}
                  fill={el.strokeColor}
                />
              </>
            )}
          </svg>
          {isSelected && (
            <div
              className="pdf-resize-handle"
              onMouseDown={(e) => startResize(e, el.id)}
            />
          )}
        </div>
      );
    }

    return null;
  };

  /* ---------------------------------------------------------------- */
  /*  JSX                                                              */
  /* ---------------------------------------------------------------- */

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "PDF Editor - CalcTools",
    url: `${SITE_URL}/tools/pdf-editor`,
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
        <h1 className="text-3xl font-extrabold mb-2">PDF Editor</h1>
        <p className="text-[var(--muted)] mb-6">
          Edit PDFs online for free — add text, images, shapes, signatures, and
          whiteout. Everything runs in your browser. No files uploaded to any
          server.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!pdfFile ? (
          /* ----- Upload area ----- */
          <div className="tool-card mb-8">
            <div
              className="pdf-dropzone"
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.classList.add("dragover");
              }}
              onDragLeave={(e) =>
                e.currentTarget.classList.remove("dragover")
              }
              onDrop={(e) => {
                e.currentTarget.classList.remove("dragover");
                onDrop(e);
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <p className="text-5xl mb-3">📄</p>
              <p className="text-lg font-semibold mb-1">
                Drop your PDF here or click to upload
              </p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Maximum file size: 50 MB
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </div>
        ) : (
          /* ----- Editor ----- */
          <>
            {/* Toolbar */}
            <div className="pdf-toolbar mb-4">
              <button
                className={activeTool === "select" ? "active" : ""}
                onClick={() => setActiveTool("select")}
                title="Select / Move"
              >
                🖱️ <span className="tb-label">Select</span>
              </button>

              <div className="tb-sep" />

              <button
                className={activeTool === "text" ? "active" : ""}
                onClick={() => setActiveTool("text")}
                title="Add Text"
              >
                ✏️ <span className="tb-label">Text</span>
              </button>

              <button
                onClick={() => imageInputRef.current?.click()}
                title="Add Image"
              >
                🖼️ <span className="tb-label">Image</span>
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />

              <button
                className={activeTool === "draw" ? "active" : ""}
                onClick={() => setActiveTool("draw")}
                title="Freehand Draw"
              >
                ✍️ <span className="tb-label">Draw</span>
              </button>

              <button
                className={activeTool === "shape" ? "active" : ""}
                onClick={() => setActiveTool("shape")}
                title="Shapes"
              >
                ⬜ <span className="tb-label">Shape</span>
              </button>

              <button
                className={activeTool === "whiteout" ? "active" : ""}
                onClick={() => setActiveTool("whiteout")}
                title="Whiteout"
              >
                🔲 <span className="tb-label">Whiteout</span>
              </button>

              <button
                onClick={openSignModal}
                className={activeTool === "sign" ? "active" : ""}
                title="Signature"
              >
                ✒️ <span className="tb-label">Sign</span>
              </button>

              <div className="tb-sep" />

              <button
                onClick={undo}
                disabled={historyIdx <= 0}
                title="Undo (Ctrl+Z)"
              >
                ↩️
              </button>
              <button
                onClick={redo}
                disabled={historyIdx >= history.length - 1}
                title="Redo (Ctrl+Y)"
              >
                ↪️
              </button>

              {selectedId && (
                <button
                  onClick={deleteSelected}
                  title="Delete selected (Del)"
                  style={{ color: "#ef4444" }}
                >
                  🗑️
                </button>
              )}

              <div className="tb-sep" />

              <button
                onClick={() => {
                  const idx = ZOOM_LEVELS.indexOf(zoom);
                  if (idx > 0) setZoom(ZOOM_LEVELS[idx - 1]);
                }}
                disabled={zoom <= ZOOM_LEVELS[0]}
                title="Zoom Out"
              >
                🔍−
              </button>
              <span
                style={{
                  fontSize: 13,
                  minWidth: 42,
                  textAlign: "center",
                  color: "var(--foreground)",
                }}
              >
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => {
                  const idx = ZOOM_LEVELS.indexOf(zoom);
                  if (idx < ZOOM_LEVELS.length - 1)
                    setZoom(ZOOM_LEVELS[idx + 1]);
                }}
                disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                title="Zoom In"
              >
                🔍+
              </button>

              <button
                onClick={() => setShowSidebar(!showSidebar)}
                title="Toggle Thumbnails"
              >
                📑
              </button>

              <div className="tb-sep" />

              <button
                className="active"
                onClick={downloadPdf}
                disabled={downloading}
                title="Download Edited PDF"
              >
                {downloading ? "⏳ Saving..." : "💾 Download"}
              </button>

              <button
                onClick={() => {
                  setPdfFile(null);
                  setPdfBytes(null);
                  setNumPages(0);
                  setElements([]);
                  setHistory([[]]);
                  setHistoryIdx(0);
                  setSelectedId(null);
                }}
                title="Upload Different PDF"
                style={{ marginLeft: "auto" }}
              >
                📂 <span className="tb-label">New File</span>
              </button>
            </div>

            {/* Tool-specific options */}
            {activeTool === "text" && (
              <div className="pdf-text-options mb-3">
                <label>Font:</label>
                <select
                  value={textFontFamily}
                  onChange={(e) => setTextFontFamily(e.target.value)}
                >
                  <option value="Helvetica">Helvetica</option>
                  <option value="Times">Times</option>
                  <option value="Courier">Courier</option>
                </select>
                <label>Size:</label>
                <input
                  type="number"
                  min={8}
                  max={72}
                  value={textFontSize}
                  onChange={(e) => setTextFontSize(Number(e.target.value))}
                  style={{ width: 55 }}
                />
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  title="Text color"
                />
                <button
                  className={textBold ? "active" : ""}
                  onClick={() => setTextBold(!textBold)}
                >
                  B
                </button>
                <button
                  className={textItalic ? "active" : ""}
                  onClick={() => setTextItalic(!textItalic)}
                  style={{ fontStyle: "italic" }}
                >
                  I
                </button>
                <span style={{ color: "var(--muted)", fontSize: 12, marginLeft: 8 }}>
                  Click on a page to place text
                </span>
              </div>
            )}

            {activeTool === "draw" && (
              <div className="pdf-text-options mb-3">
                <input
                  type="color"
                  value={penColor}
                  onChange={(e) => setPenColor(e.target.value)}
                  title="Pen color"
                />
                <label>Size:</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={penSize}
                  onChange={(e) => setPenSize(Number(e.target.value))}
                  style={{ width: 50 }}
                />
                <button
                  className={eraserMode ? "active" : ""}
                  onClick={() => setEraserMode(!eraserMode)}
                >
                  Eraser
                </button>
                <span style={{ color: "var(--muted)", fontSize: 12, marginLeft: 8 }}>
                  Draw directly on the page
                </span>
              </div>
            )}

            {activeTool === "shape" && (
              <div className="pdf-text-options mb-3">
                <label>Shape:</label>
                <select
                  value={shapeKind}
                  onChange={(e) => setShapeKind(e.target.value as ShapeKind)}
                >
                  <option value="rect">Rectangle</option>
                  <option value="circle">Circle</option>
                  <option value="line">Line</option>
                  <option value="arrow">Arrow</option>
                </select>
                <label>Stroke:</label>
                <input
                  type="color"
                  value={shapeStroke}
                  onChange={(e) => setShapeStroke(e.target.value)}
                />
                <label>Fill:</label>
                <select
                  value={shapeFill}
                  onChange={(e) => setShapeFill(e.target.value)}
                >
                  <option value="transparent">None</option>
                  <option value="#ff000033">Red</option>
                  <option value="#0000ff33">Blue</option>
                  <option value="#00ff0033">Green</option>
                  <option value="#ffff0033">Yellow</option>
                  <option value="#ffffff">White</option>
                </select>
                <label>Width:</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={shapeStrokeWidth}
                  onChange={(e) => setShapeStrokeWidth(Number(e.target.value))}
                  style={{ width: 50 }}
                />
                <span style={{ color: "var(--muted)", fontSize: 12, marginLeft: 8 }}>
                  Click and drag on a page
                </span>
              </div>
            )}

            {activeTool === "whiteout" && (
              <div className="pdf-text-options mb-3">
                <span style={{ color: "var(--muted)", fontSize: 13 }}>
                  Click and drag to draw a white rectangle that covers existing content
                </span>
              </div>
            )}

            {activeTool === "image" && pendingImage && (
              <div className="pdf-text-options mb-3">
                <span style={{ color: "var(--muted)", fontSize: 13 }}>
                  Click on a page to place the image
                </span>
                <button onClick={() => { setPendingImage(null); setActiveTool("select"); }}>
                  Cancel
                </button>
              </div>
            )}

            {activeTool === "sign" && pendingSignature && (
              <div className="pdf-text-options mb-3">
                <span style={{ color: "var(--muted)", fontSize: 13 }}>
                  Click on a page to place your signature
                </span>
                <button onClick={() => { setPendingSignature(null); setActiveTool("select"); }}>
                  Cancel
                </button>
              </div>
            )}

            {/* Loading state */}
            {loading && (
              <div className="pdf-loading">
                <div className="pdf-spinner" />
                Rendering PDF pages...
              </div>
            )}

            {/* Workspace: sidebar + canvas area */}
            <div className="pdf-workspace">
              {/* Thumbnail sidebar */}
              <div className={`pdf-sidebar ${showSidebar ? "" : "hidden"}`}>
                {Array.from({ length: numPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <div
                      key={pageNum}
                      className="pdf-thumb"
                      onClick={() => {
                        const el = document.getElementById(
                          `pdf-page-${pageNum}`
                        );
                        el?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                    >
                      <canvas id={`thumb-${pageNum}`} />
                      <div className="pdf-thumb-label">{pageNum}</div>
                    </div>
                  )
                )}
              </div>

              {/* Canvas area */}
              <div className="pdf-canvas-area" ref={pageCanvasArea}>
                {Array.from({ length: numPages }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const pageEls = elements.filter(
                      (el) => el.page === pageNum
                    );
                    return (
                      <div key={pageNum} id={`pdf-page-${pageNum}`}>
                        <div
                          className="pdf-page-wrapper"
                          style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
                          onClick={(e) => handlePageClick(e, pageNum)}
                          onMouseDown={(e) => handlePageMouseDown(e, pageNum)}
                          onMouseUp={(e) => handlePageMouseUp(e, pageNum)}
                        >
                          <canvas
                            className="pdf-render-canvas"
                            ref={(el) => {
                              if (el) canvasRefs.current.set(pageNum, el);
                            }}
                          />

                          {/* Drawing overlay canvas */}
                          {activeTool === "draw" && (
                            <canvas
                              className="pdf-draw-canvas"
                              ref={(el) => {
                                if (el) initDrawCanvas(pageNum, el);
                              }}
                              onMouseDown={(e) => drawStart(e, pageNum)}
                              onMouseMove={(e) => drawMove(e, pageNum)}
                              onMouseUp={() => drawEnd(pageNum)}
                              onMouseLeave={() => drawEnd(pageNum)}
                              onTouchStart={(e) => drawStart(e, pageNum)}
                              onTouchMove={(e) => drawMove(e, pageNum)}
                              onTouchEnd={() => drawEnd(pageNum)}
                            />
                          )}

                          {/* Persistent drawing display (when not in draw mode) */}
                          {activeTool !== "draw" && (
                            <canvas
                              className="pdf-draw-canvas"
                              style={{ pointerEvents: "none" }}
                              ref={(el) => {
                                if (el) {
                                  // Copy from draw canvas if exists
                                  const src = drawCanvasRefs.current.get(pageNum);
                                  if (src && src !== el) {
                                    el.width = src.width;
                                    el.height = src.height;
                                    el.style.width = src.style.width;
                                    el.style.height = src.style.height;
                                    const ctx = el.getContext("2d");
                                    if (ctx) ctx.drawImage(src, 0, 0);
                                  }
                                }
                              }}
                            />
                          )}

                          {/* Element overlay */}
                          <div
                            className={`pdf-page-overlay ${
                              activeTool === "draw" ? "" : "interactive"
                            }`}
                          >
                            {pageEls.map(renderElement)}
                          </div>
                        </div>
                        <div className="pdf-page-info">
                          Page {pageNum} of {numPages}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </>
        )}

        {/* Signature Modal */}
        {showSignModal && (
          <div
            className="pdf-modal-overlay"
            onClick={() => setShowSignModal(false)}
          >
            <div className="pdf-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Draw Your Signature</h3>
              <div>
                <canvas
                  ref={signCanvasRef}
                  onMouseDown={signStart}
                  onMouseMove={signMove}
                  onMouseUp={signEnd}
                  onMouseLeave={signEnd}
                  onTouchStart={signStart}
                  onTouchMove={signMove}
                  onTouchEnd={signEnd}
                />
              </div>
              <div className="pdf-modal-actions">
                <button
                  className="btn-primary"
                  style={{
                    background: "transparent",
                    color: "var(--foreground)",
                    border: "1px solid var(--card-border)",
                    padding: "8px 16px",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                  onClick={clearSignature}
                >
                  Clear
                </button>
                <button
                  className="btn-primary"
                  style={{
                    background: "transparent",
                    color: "var(--foreground)",
                    border: "1px solid var(--card-border)",
                    padding: "8px 16px",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                  onClick={() => setShowSignModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  style={{
                    padding: "8px 20px",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                  onClick={applySignature}
                >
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
            Free Online PDF Editor — Edit PDFs Directly in Your Browser
          </h2>
          <div
            className="prose max-w-none text-sm leading-relaxed"
            style={{ color: "var(--muted)" }}
          >
            <p className="mb-3">
              {SITE_NAME}&apos;s PDF Editor is a powerful, completely free tool
              that lets you edit any PDF document directly in your web browser.
              Whether you need to add text annotations, insert images, draw
              freehand notes, place your signature, or whiteout sensitive
              information, this editor handles it all without requiring any
              software installation, account creation, or file uploads to
              external servers.
            </p>
            <p className="mb-3">
              <strong>Complete Privacy &amp; Security:</strong> Unlike many
              online PDF editors that upload your files to cloud servers, our
              tool processes everything locally in your browser using
              JavaScript. Your PDF never leaves your computer. This makes it
              ideal for editing confidential documents, contracts, tax forms,
              and any files containing sensitive personal information. Once you
              close the browser tab, all data is gone.
            </p>
            <p className="mb-3">
              <strong>Add Text to Any PDF:</strong> Click anywhere on a page to
              insert a text box. Choose from Helvetica, Times New Roman, or
              Courier fonts. Adjust font size from 8px to 72px, pick any color,
              and toggle bold or italic styling. Text boxes can be repositioned
              by dragging and resized as needed. Perfect for filling out PDF
              forms, adding notes, or labeling diagrams.
            </p>
            <p className="mb-3">
              <strong>Insert Images &amp; Signatures:</strong> Upload any JPG
              or PNG image and place it on your PDF pages. Resize images using
              corner handles and reposition them by dragging. The signature tool
              provides a dedicated drawing canvas where you can draw your
              signature with a mouse or touch screen, then stamp it onto any
              page — great for digitally signing contracts, agreements, and
              official documents.
            </p>
            <p className="mb-3">
              <strong>Freehand Drawing &amp; Annotations:</strong> Use the
              drawing tool to annotate PDF pages with freehand strokes. Choose
              pen color and size, or switch to eraser mode to fix mistakes. The
              shapes tool lets you add rectangles, circles, lines, and arrows
              with customizable stroke color, fill color, and line width.
            </p>
            <p className="mb-3">
              <strong>Whiteout &amp; Redaction:</strong> Need to cover existing
              text in your PDF? The whiteout tool lets you draw white
              rectangles over any content to hide it. When you download the
              edited PDF, the whiteout is baked into the file as a solid white
              rectangle, effectively covering the original content in the
              output.
            </p>
            <p className="mb-3">
              <strong>How It Works:</strong> This editor uses{" "}
              <em>pdfjs-dist</em> (by Mozilla) to render each page of your PDF
              to an HTML canvas at high resolution. An overlay layer on top of
              each page allows you to add and position editing elements. When
              you click Download, <em>pdf-lib</em> loads the original PDF and
              applies all your additions — text, images, shapes, drawings, and
              whiteout — calculating the correct coordinates with Y-axis
              flipping (PDF uses bottom-left origin). The result is a standard
              PDF file that works in any PDF viewer.
            </p>
            <p>
              <strong>Key Features:</strong> Drag-and-drop PDF upload, page
              thumbnails sidebar, zoom controls (50% to 150%), undo/redo with
              keyboard shortcuts (Ctrl+Z / Ctrl+Y), Delete key to remove
              selected elements, and instant download of the edited PDF. Works
              on Chrome, Firefox, Edge, and Safari. No watermarks, no file
              size limits beyond 50 MB, no usage restrictions. Edit as many
              PDFs as you need, completely free.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
