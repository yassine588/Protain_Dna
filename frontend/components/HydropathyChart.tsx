"use client";

import { useRef, useState } from "react";
import { Download } from "lucide-react";

interface ProfilePoint {
  position: number;
  aa: string;
  window: string;
  hydropathy: number;
  antigenicity: number;
}

interface Props {
  title: string;
  points: ProfilePoint[];
}

export default function HydropathyChart({ title, points }: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  if (!points.length) return null;

  const width = 760;
  const height = 270;
  const padL = 48;
  const padR = 20;
  const padT = 30;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minY = -4.5;
  const maxY = 4.5;

  const xScale = (idx: number) =>
    padL + (points.length > 1 ? (idx / (points.length - 1)) * plotW : plotW / 2);
  const yScale = (val: number) =>
    padT + ((maxY - Math.max(minY, Math.min(maxY, val))) / (maxY - minY)) * plotH;

  const kdPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(i).toFixed(1)} ${yScale(p.hydropathy).toFixed(1)}`)
    .join(" ");

  const hwPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(i).toFixed(1)} ${yScale(p.antigenicity).toFixed(1)}`)
    .join(" ");

  const active = hoverIdx !== null ? points[hoverIdx] : null;

  const exportSvg = () => {
    if (!svgRef.current) return;
    const blob = new Blob([svgRef.current.outerHTML], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "helixforge_hydropathy_antigenicity.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Kyte-Doolittle Hydropathy & Hopp-Woods Surface Antigenicity
          </h3>
          <p className="text-[11px] text-slate-400">
            {active
              ? `Pos ${active.position} (${active.aa}) · Window: ${active.window} · Hydropathy: ${active.hydropathy} · Antigenicity: ${active.antigenicity}`
              : "Move cursor across the plot to inspect exact amino-acid windows, transmembrane peaks (>1.6), and surface epitopes (>0.8)."}
          </p>
        </div>
        <button
          onClick={exportSvg}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
        >
          <Download className="w-3.5 h-3.5" /> Export SVG
        </button>
      </div>

      <div className="overflow-x-auto bg-[#060b14] rounded-lg border border-slate-800/80 p-2">
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * width;
            const frac = Math.max(0, Math.min(1, (relX - padL) / plotW));
            setHoverIdx(Math.round(frac * (points.length - 1)));
          }}
        >
          <rect width={width} height={height} fill="#060b14" rx="8" />
          <text x={padL} y="18" fill="#cbd5e1" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600">
            {title} — Sliding-Window Protein Physicochemical Profile
          </text>

          {/* Grid lines */}
          {[-4, -2, 0, 2, 4].map((v) => {
            const y = yScale(v);
            return (
              <g key={v}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke={v === 0 ? "#475569" : "#1e293b"} strokeWidth="1" />
                <text x={padL - 8} y={y + 3} textAnchor="end" fill="#64748b" fontFamily="monospace" fontSize="9">
                  {v > 0 ? `+${v}` : v}
                </text>
              </g>
            );
          })}

          {/* Threshold lines: TM (+1.6) and Epitope (+0.8) */}
          <line x1={padL} y1={yScale(1.6)} x2={width - padR} y2={yScale(1.6)} stroke="#38bdf8" strokeDasharray="4 4" opacity="0.45" />
          <line x1={padL} y1={yScale(0.8)} x2={width - padR} y2={yScale(0.8)} stroke="#34d399" strokeDasharray="4 4" opacity="0.45" />

          {/* Curves */}
          <path d={kdPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
          <path d={hwPath} fill="none" stroke="#34d399" strokeWidth="2.0" />

          {/* Hover crosshair */}
          {hoverIdx !== null && active && (
            <g>
              <line x1={xScale(hoverIdx)} y1={padT} x2={xScale(hoverIdx)} y2={height - padB} stroke="#94a3b8" strokeDasharray="3 3" />
              <circle cx={xScale(hoverIdx)} cy={yScale(active.hydropathy)} r="4" fill="#38bdf8" />
              <circle cx={xScale(hoverIdx)} cy={yScale(active.antigenicity)} r="4" fill="#34d399" />
            </g>
          )}

          {/* X-axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const idx = Math.round(f * (points.length - 1));
            const pt = points[idx];
            return (
              <text key={f} x={xScale(idx)} y={height - 12} textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="9">
                aa {pt.position}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-sky-400" /> Kyte-Doolittle Hydropathy (&gt;+1.6 = Transmembrane)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-400" /> Hopp-Woods Antigenicity (&gt;+0.8 = Surface Epitope)</span>
      </div>
    </div>
  );
}
