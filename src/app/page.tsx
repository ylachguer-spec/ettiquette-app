"use client";

import { useState, useMemo, useCallback } from "react";
import {
  generateLocations,
  toCSV,
  toNetSuiteCSV,
  ALLEE_CONFIGS,
} from "@/lib/locations";
import { generatePDF } from "@/lib/generate-pdf";
import LabelPreview from "@/components/label-preview";

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob(["\uFEFF" + content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [selected, setSelected] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8]);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);

  const locations = useMemo(
    () => generateLocations(selected.length === 8 ? undefined : selected),
    [selected]
  );

  const allSelected = selected.length === 8;

  const toggleAllee = (n: number) => {
    setSelected((prev) =>
      prev.includes(n) ? prev.filter((a) => a !== n) : [...prev, n].sort()
    );
  };

  const toggleAll = () => {
    setSelected(allSelected ? [] : [1, 2, 3, 4, 5, 6, 7, 8]);
  };

  const sampleLoc = locations[0];

  const handlePDF = useCallback(async () => {
    if (locations.length === 0) return;
    setGenerating(true);
    setProgress(0);
    setTotal(locations.length);
    try {
      const doc = await generatePDF(locations, (cur, tot) => {
        setProgress(cur);
        setTotal(tot);
      });
      doc.save("etiquettes_mezzanine.pdf");
    } finally {
      setGenerating(false);
    }
  }, [locations]);

  const handleCSV = () => {
    if (locations.length === 0) return;
    downloadBlob(
      toCSV(locations),
      "emplacements_mezzanine.csv",
      "text/csv;charset=utf-8"
    );
  };

  const handleNetSuite = () => {
    if (locations.length === 0) return;
    downloadBlob(
      toNetSuiteCSV(locations),
      "import_netsuite_wms.csv",
      "text/csv;charset=utf-8"
    );
  };

  const pct = total > 0 ? Math.round((progress / total) * 100) : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="text-white py-6 px-8"
        style={{ background: "linear-gradient(135deg, #185FA5, #0d3f73)" }}
      >
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold tracking-wide">
            Etiquettes Mezzanine
          </h1>
          <p className="text-blue-200 text-sm mt-1">
            Generateur d&apos;etiquettes d&apos;emplacement — NetSuite WMS
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-8 space-y-8">
        {/* Selection allees */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Selection des allees
            </h2>
            <button
              onClick={toggleAll}
              className="text-sm px-3 py-1 rounded-md border border-gray-300 hover:bg-gray-50 transition"
            >
              {allSelected ? "Tout deselectionner" : "Tout selectionner"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ALLEE_CONFIGS.map((cfg) => {
              const checked = selected.includes(cfg.allee);
              return (
                <label
                  key={cfg.allee}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    checked
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAllee(cfg.allee)}
                    className="mt-1 accent-blue-600"
                  />
                  <div>
                    <div className="font-medium text-gray-800 text-sm">
                      Allee {cfg.allee.toString().padStart(2, "0")}
                    </div>
                    <div className="text-xs text-gray-500">
                      {cfg.count} emplacements
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Compteur */}
          <div className="mt-5 flex items-center gap-3 p-4 rounded-lg bg-gray-50 border border-gray-100">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ background: "#185FA5" }}
            >
              {locations.length}
            </div>
            <div>
              <div className="font-semibold text-gray-800">
                etiquettes a generer
              </div>
              <div className="text-xs text-gray-500">
                {selected.length} allee{selected.length > 1 ? "s" : ""}{" "}
                selectionnee{selected.length > 1 ? "s" : ""} —{" "}
                {Math.ceil(locations.length / 10)} pages A4
              </div>
            </div>
          </div>
        </section>

        {/* Apercu */}
        {sampleLoc && (
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Apercu de l&apos;etiquette
            </h2>
            <div className="flex justify-center">
              <LabelPreview
                locId={sampleLoc.id}
                allee={sampleLoc.allee}
                travee={sampleLoc.travee}
                etage={sampleLoc.etage}
                position={sampleLoc.position}
              />
            </div>
          </section>
        )}

        {/* Telechargements */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Telecharger les fichiers
          </h2>

          {generating && (
            <div className="mb-5">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Generation du PDF...</span>
                <span>
                  {progress}/{total} ({pct}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all duration-200"
                  style={{ width: `${pct}%`, background: "#185FA5" }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* PDF */}
            <button
              onClick={handlePDF}
              disabled={generating || locations.length === 0}
              className="flex flex-col items-center gap-2 p-5 rounded-xl border-2 border-dashed transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ borderColor: generating ? "#185FA5" : undefined }}
            >
              <svg
                className="w-10 h-10 text-red-500"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 2l5 5h-5V4zM6 20V4h6v7h6v9H6z" />
                <path d="M8 15h2v2H8zm0-3h2v2H8zm4 3h4v2h-4zm0-3h4v2h-4z" />
              </svg>
              <span className="font-semibold text-sm text-gray-700">
                {generating ? "Generation..." : "Etiquettes PDF"}
              </span>
              <span className="text-xs text-gray-400">
                {locations.length} etiquettes avec QR codes
              </span>
            </button>

            {/* CSV */}
            <button
              onClick={handleCSV}
              disabled={locations.length === 0}
              className="flex flex-col items-center gap-2 p-5 rounded-xl border-2 border-dashed transition hover:border-green-400 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-10 h-10 text-green-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 2l5 5h-5V4zM6 20V4h6v7h6v9H6z" />
              </svg>
              <span className="font-semibold text-sm text-gray-700">
                CSV Source
              </span>
              <span className="text-xs text-gray-400">
                ID, Allee, Travee, Etage, Position
              </span>
            </button>

            {/* NetSuite */}
            <button
              onClick={handleNetSuite}
              disabled={locations.length === 0}
              className="flex flex-col items-center gap-2 p-5 rounded-xl border-2 border-dashed transition hover:border-orange-400 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-10 h-10 text-orange-500"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
              </svg>
              <span className="font-semibold text-sm text-gray-700">
                Import NetSuite
              </span>
              <span className="text-xs text-gray-400">
                CSV format NetSuite WMS
              </span>
            </button>
          </div>
        </section>
      </main>

      <footer className="text-center py-6 text-xs text-gray-400">
        Etiquettes Mezzanine — NetSuite WMS — {new Date().getFullYear()}
      </footer>
    </div>
  );
}
