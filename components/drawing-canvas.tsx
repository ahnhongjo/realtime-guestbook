"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Paintbrush, RotateCcw } from "lucide-react";

type DrawingCanvasProps = {
  onExportReady: (blob: Blob | null) => void;
};

export function DrawingCanvas({ onExportReady }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [tool, setTool] = useState<"draw" | "erase">("draw");
  const [color, setColor] = useState("#5f4532");

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 4;
    context.fillStyle = "#fffaf1";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const syncExport = () => {
    const canvas = canvasRef.current;

    if (!canvas) {
      onExportReady(null);
      return;
    }

    canvas.toBlob((blob) => {
      onExportReady(blob);
    }, "image/png");
  };

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * event.currentTarget.width,
      y:
        ((event.clientY - rect.top) / rect.height) * event.currentTarget.height,
    };
  };

  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context || !drawingRef.current) {
      return;
    }

    const point = getPoint(event);
    context.strokeStyle = tool === "erase" ? "#fffaf1" : color;
    context.lineWidth = tool === "erase" ? 16 : 4;
    context.lineTo(point.x, point.y);
    context.stroke();
  };

  const startDrawing = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    drawingRef.current = true;
    const point = getPoint(event);
    context.beginPath();
    context.moveTo(point.x, point.y);
  };

  const stopDrawing = () => {
    if (!drawingRef.current) {
      return;
    }

    drawingRef.current = false;
    syncExport();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#fffaf1";
    context.fillRect(0, 0, canvas.width, canvas.height);
    onExportReady(null);
  };

  return (
    <div className="space-y-4 rounded-3xl border border-black/10 bg-white/80 p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <button
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            tool === "draw" ? "bg-ink text-white" : "bg-black/5 text-ink"
          }`}
          type="button"
          onClick={() => setTool("draw")}
        >
          <Paintbrush className="h-4 w-4" />
          펜
        </button>
        <button
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            tool === "erase" ? "bg-ink text-white" : "bg-black/5 text-ink"
          }`}
          type="button"
          onClick={() => setTool("erase")}
        >
          <Eraser className="h-4 w-4" />
          지우개
        </button>
        <label className="flex items-center gap-2 rounded-full bg-black/5 px-4 py-2 text-sm font-medium text-ink">
          색상
          <input
            className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
          />
        </label>
        <button
          className="inline-flex items-center gap-2 rounded-full bg-black/5 px-4 py-2 text-sm font-medium text-ink"
          type="button"
          onClick={clearCanvas}
        >
          <RotateCcw className="h-4 w-4" />
          모두 지우기
        </button>
      </div>
      <canvas
        ref={canvasRef}
        className="aspect-[4/3] w-full touch-none rounded-3xl border border-dashed border-black/15 bg-[#fffaf1]"
        height={600}
        width={800}
        onPointerDown={startDrawing}
        onPointerLeave={stopDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
      />
      <p className="text-sm text-black/60">
        손글씨처럼 가볍게 스케치한 뒤 바로 방명록 카드로 저장할 수 있어요.
      </p>
    </div>
  );
}
