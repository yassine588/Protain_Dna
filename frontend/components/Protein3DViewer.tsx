"use client";

import { useEffect, useRef, useState } from "react";
import { Box, RotateCcw, Search, Sparkles } from "lucide-react";

declare global {
  interface Window {
    $3Dmol?: any;
  }
}

interface StructurePreset {
  id: string;
  source: "rcsb" | "alphafold";
  name: string;
  organism: string;
  category: string;
  resolution: string;
  url: string;
  description: string;
}

const DEFAULT_STRUCTURES: StructurePreset[] = [
  {
    id: "1ZNI",
    source: "rcsb",
    name: "Human Insulin Hexamer",
    organism: "Homo sapiens",
    category: "Metabolic Hormone",
    resolution: "1.50 Å",
    url: "https://files.rcsb.org/download/1ZNI.pdb",
    description: "Classic R-state insulin hexamer with zinc coordination sites.",
  },
  {
    id: "4OO8",
    source: "rcsb",
    name: "CRISPR-Cas9 Endonuclease Complex",
    organism: "Streptococcus pyogenes",
    category: "Genome Editing",
    resolution: "2.50 Å",
    url: "https://files.rcsb.org/download/4OO8.pdb",
    description: "SpCas9 bound to sgRNA and target DNA strand.",
  },
  {
    id: "1GFL",
    source: "rcsb",
    name: "Green Fluorescent Protein (GFP)",
    organism: "Aequorea victoria",
    category: "Fluorescent Reporter",
    resolution: "1.90 Å",
    url: "https://files.rcsb.org/download/1GFL.pdb",
    description: "11-stranded beta-barrel housing the Ser65-Tyr66-Gly67 chromophore.",
  },
  {
    id: "1GZX",
    source: "rcsb",
    name: "Human Oxy-Hemoglobin",
    organism: "Homo sapiens",
    category: "Oxygen Transport",
    resolution: "2.10 Å",
    url: "https://files.rcsb.org/download/1GZX.pdb",
    description: "Tetrameric alpha2-beta2 globin complex with heme prosthetic groups.",
  },
  {
    id: "AF-P04725-F1",
    source: "alphafold",
    name: "Wheat Alpha/Beta-Gliadin (Gli-D2 Family)",
    organism: "Triticum aestivum",
    category: "Agritech / Celiac Research",
    resolution: "AlphaFold v4",
    url: "https://alphafold.ebi.ac.uk/files/AF-P04725-F1-model_v4.pdb",
    description: "AlphaFold predicted structure of wheat alpha-gliadin containing celiac epitopes.",
  },
];

export default function Protein3DViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [selected, setSelected] = useState<StructurePreset>(DEFAULT_STRUCTURES[0]);
  const [customPdb, setCustomPdb] = useState("");
  const [styleMode, setStyleMode] = useState<"cartoon" | "stick" | "sphere">("cartoon");
  const [colorScheme, setColorScheme] = useState<"spectrum" | "chain" | "ssJmol">("spectrum");
  const [spinning, setSpinning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (window.$3Dmol) {
      setScriptReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://3dmol.org/build/3Dmol-min.js";
    script.async = true;
    script.onload = () => setScriptReady(true);
    script.onerror = () => setError("Could not load 3Dmol.js WebGL library.");
    document.head.appendChild(script);
  }, []);

  const applyStyle = (viewer: any, mode: string, color: string) => {
    if (!viewer) return;
    viewer.setStyle({}, {});
    if (mode === "cartoon") {
      viewer.setStyle({}, { cartoon: { color } });
    } else if (mode === "stick") {
      viewer.setStyle({}, { stick: { colorscheme: color === "spectrum" ? "default" : color } });
    } else {
      viewer.setStyle({}, { sphere: { scale: 0.35, colorscheme: "default" } });
    }
    viewer.render();
  };

  const loadStructure = async (preset: StructurePreset) => {
    if (!scriptReady || !containerRef.current || !window.$3Dmol) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(preset.url);
      if (!res.ok) throw new Error(`Structure ${preset.id} could not be fetched (${res.status}).`);
      const pdbData = await res.text();
      if (!viewerRef.current) {
        viewerRef.current = window.$3Dmol.createViewer(containerRef.current, {
          backgroundColor: "#060b14",
        });
      }
      const viewer = viewerRef.current;
      viewer.clear();
      viewer.addModel(pdbData, "pdb");
      applyStyle(viewer, styleMode, colorScheme);
      viewer.zoomTo();
      viewer.spin(spinning ? "y" : false);
      viewer.render();
    } catch (e: any) {
      setError(e.message || "Failed to render 3D structure.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (scriptReady) {
      loadStructure(selected);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scriptReady, selected]);

  useEffect(() => {
    if (viewerRef.current) {
      applyStyle(viewerRef.current, styleMode, colorScheme);
    }
  }, [styleMode, colorScheme]);

  useEffect(() => {
    if (viewerRef.current) {
      viewerRef.current.spin(spinning ? "y" : false);
    }
  }, [spinning]);

  const handleCustomLoad = () => {
    const id = customPdb.trim().toUpperCase();
    if (!id) return;
    const isAlphaFold = id.startsWith("AF-");
    setSelected({
      id,
      source: isAlphaFold ? "alphafold" : "rcsb",
      name: `Custom Structure ${id}`,
      organism: isAlphaFold ? "AlphaFold DB" : "RCSB Protein Data Bank",
      category: "Custom Query",
      resolution: isAlphaFold ? "Predicted" : "Experimental",
      url: isAlphaFold
        ? `https://alphafold.ebi.ac.uk/files/${id}-model_v4.pdb`
        : `https://files.rcsb.org/download/${id}.pdb`,
      description: `Live structure fetched directly from ${isAlphaFold ? "AlphaFold DB" : "RCSB PDB"}.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0b1220] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Box className="w-4 h-4 text-cyan-400" />
                {selected.name}{" "}
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {selected.id}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {selected.organism} · {selected.resolution} · {selected.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(["cartoon", "stick", "sphere"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setStyleMode(m)}
                  className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition ${
                    styleMode === m
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {m}
                </button>
              ))}
              <select
                value={colorScheme}
                onChange={(e) => setColorScheme(e.target.value as any)}
                className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded px-2 py-1"
              >
                <option value="spectrum">Spectrum</option>
                <option value="chain">By Chain</option>
                <option value="ssJmol">Secondary Structure</option>
              </select>
              <button
                onClick={() => setSpinning((s) => !s)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                  spinning ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-400"
                }`}
              >
                {spinning ? "Spin: ON" : "Spin: OFF"}
              </button>
              <button
                onClick={() => viewerRef.current?.zoomTo()}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
                title="Reset Camera"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative w-full h-[460px] rounded-lg overflow-hidden border border-slate-800 bg-[#060b14]">
            <div ref={containerRef} className="w-full h-full" />
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-cyan-300 text-sm font-medium">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Fetching 3D coordinates from {selected.source.toUpperCase()}...
                </div>
              </div>
            )}
            {error && (
              <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-rose-500/20 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Interactive WebGL canvas: drag to rotate, scroll to zoom, right-drag to pan. Powered by 3Dmol.js + RCSB PDB / AlphaFold DB.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-white mb-2">Fetch Any RCSB PDB or AlphaFold ID</h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={customPdb}
                onChange={(e) => setCustomPdb(e.target.value)}
                placeholder="e.g. 6VXX or AF-P04725-F1"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleCustomLoad}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5" />
                Load
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Curated Research Benchmarks
            </h4>
            {DEFAULT_STRUCTURES.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelected(item)}
                className={`w-full text-left p-3 rounded-lg border transition ${
                  selected.id === item.id
                    ? "bg-cyan-500/10 border-cyan-500/50"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{item.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                    {item.id}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {item.organism} · {item.category}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
