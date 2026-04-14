"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface Props {
  locId: string;
  allee: string;
  travee: string;
  etage: string;
  position: string;
}

export default function LabelPreview({ locId, allee, travee, etage, position }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, locId, {
        width: 68,
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#000000", light: "#FFFFFF" },
      });
    }
  }, [locId]);

  return (
    <div
      style={{
        width: 400,
        height: 200,
        border: "1px solid #ccc",
        borderRadius: 6,
        display: "flex",
        overflow: "hidden",
        fontFamily: "Arial, sans-serif",
        background: "#fff",
      }}
    >
      {/* Bandeau bleu */}
      <div
        style={{
          width: 32,
          minWidth: 32,
          background: "#185FA5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            color: "#fff",
            fontWeight: 700,
            fontSize: 11,
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            letterSpacing: 2,
          }}
        >
          MEZZANINE
        </span>
      </div>

      {/* Zone texte */}
      <div
        style={{
          flex: 1,
          padding: "16px 14px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'Courier New', monospace",
              fontWeight: 700,
              fontSize: 24,
              color: "#000",
              letterSpacing: 1,
            }}
          >
            {locId}
          </div>
          <div
            style={{
              height: 1,
              background: "#ddd",
              margin: "8px 0",
            }}
          />
          <div style={{ fontSize: 12, color: "#555" }}>
            Allee {allee} &nbsp;|&nbsp; Travee {travee} &nbsp;|&nbsp; Etage{" "}
            {etage} &nbsp;|&nbsp; Position {position}
          </div>
        </div>
        <div style={{ fontSize: 11, color: "#999", fontStyle: "italic" }}>
          Scanner pour NetSuite WMS
        </div>
      </div>

      {/* Zone QR */}
      <div
        style={{
          width: 92,
          minWidth: 92,
          background: "#f5f8fc",
          borderLeft: "1px solid #dde4ef",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
