"use client";

import { useRef, useState } from "react";
import { CircleDot, Download, Minus } from "lucide-react";

interface OrfItem {
  frame: string;
  start: number;
  end: number;
  length_aa: number;
  strand: string;
}

interface RestrictionItem {
  enzyme: string;
  recognition_site: string;
  cut_positions: number[];
}

interface CrisprGuideItem {
  spacer: string;
  pam: string;
  strand: string;
  cut_position_bp: number;
  efficiency_score: number;
}

interface Props {
  title: string;
  lengthBp: number;
  orfs?: OrfItem[];
  restrictionSites?: RestrictionItem[];
  crisprGuides?: CrisprGuideItem[];
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function GenePlasmidMap({
  title,
  lengthBp,
  orfs = [],
  restrictionSites = [],
  crisprGuides = [],
}: Props) {
  const [view, setView] = useState<"circular" | "linear">("circular");
  const [hovered, setHovered] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const safeLen = Math.max(lengthBp, 1);

  const exportSvg = () => {
    if (!svgRef.current) return;
    const blob = new Blob([svgRef.current.outerHTML], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `helixforge_${view}_map.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Flatten restriction cuts (cap at 18 for readability)
  const flatCuts = restrictionSites
    .flatMap((rs) => rs.cut_positions.map((pos) => ({ enzyme: rs.enzyme, pos })))
    .slice(0, 18);

  const topOrfs = orfs.slice(0, 6);
  const topGuides = crisprGuides.slice(0, 10);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Interactive Gene & Plasmid Feature Map
          </h3>
          <p className="text-[11px] text-slate-400">
            {hovered || "Hover over ORFs (cyan/emerald), Restriction Cuts (amber), or CRISPR Cleavage Sites (rose)"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("circular")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              view === "circular" ? "bg-cyan-400 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" /> Circular
          </button>
          <button
            onClick={() => setView("linear")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              view === "linear" ? "bg-cyan-400 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
            }`}
          >
            <Minus className="w-3.5 h-3.5" /> Linear
          </button>
          <button
            onClick={exportSvg}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
          >
            <Download className="w-3.5 h-3.5" /> SVG
          </button>
        </div>
      </div>

      <div className="flex justify-center overflow-x-auto bg-[#060b14] rounded-lg border border-slate-800/80 p-3">
        {view === "circular" ? (
          <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width="520" height="390" viewBox="0 0 520 390">
            <rect width="520" height="390" fill="#060b14" rx="8" />
            {/* Backbone circle */}
            <circle cx="260" cy="195" r="115" fill="none" stroke="#334155" strokeWidth="6" />
            <text x="260" y="188" textAnchor="middle" fill="#f8fafc" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700">
              {title.slice(0, 22)}
            </text>
            <text x="260" y="207" textAnchor="middle" fill="#38bdf8" fontFamily="monospace" fontSize="11">
              {safeLen.toLocaleString()} bp
            </text>

            {/* ORFs as concentric arcs */}
            {topOrfs.map((orf, idx) => {
              const startA = (orf.start / safeLen) * 360;
              const endA = Math.max(startA + 4, (orf.end / safeLen) * 360);
              const r = 100 - (idx % 3) * 12;
              const color = orf.strand === "+" ? "#34d399" : "#38bdf8";
              return (
                <path
                  key={`orf-${idx}`}
                  d={describeArc(260, 195, r, startA, Math.min(endA, startA + 355))}
                  fill="none"
                  stroke={color}
                  strokeWidth="7"
                  strokeLinecap="round"
                  className="cursor-pointer opacity-85 hover:opacity-100"
                  onMouseEnter={() =>
                    setHovered(`ORF Frame ${orf.frame}: ${orf.start}..${orf.end} bp (${orf.length_aa} aa)`)
                  }
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}

            {/* Restriction cuts as outer amber ticks */}
            {flatCuts.map((cut, idx) => {
              const angle = (cut.pos / safeLen) * 360;
              const p1 = polarToCartesian(260, 195, 118, angle);
              const p2 = polarToCartesian(260, 195, 134, angle);
              const pt = polarToCartesian(260, 195, 152, angle);
              return (
                <g
                  key={`cut-${idx}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(`Restriction Site: ${cut.enzyme} cuts at ${cut.pos} bp`)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#fbbf24" strokeWidth="1.8" />
                  <text
                    x={pt.x}
                    y={pt.y + 3}
                    textAnchor={pt.x >= 260 ? "start" : "end"}
                    fill="#fde68a"
                    fontFamily="monospace"
                    fontSize="9"
                  >
                    {cut.enzyme} ({cut.pos})
                  </text>
                </g>
              );
            })}

            {/* CRISPR cut markers as rose dots on backbone */}
            {topGuides.map((g, idx) => {
              const angle = (g.cut_position_bp / safeLen) * 360;
              const pt = polarToCartesian(260, 195, 115, angle);
              return (
                <circle
                  key={`g-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  fill="#fb7185"
                  stroke="#060b14"
                  strokeWidth="1.5"
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setHovered(
                      `CRISPR sgRNA (${g.strand}): ${g.spacer} [${g.pam}] · Cut @ ${g.cut_position_bp} bp · Score ${g.efficiency_score}`
                    )
                  }
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
          </svg>
        ) : (
          <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width="680" height="220" viewBox="0 0 680 220">
            <rect width="680" height="220" fill="#060b14" rx="8" />
            <text x="24" y="26" fill="#f8fafc" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700">
              {title} ({safeLen.toLocaleString()} bp)
            </text>
            {/* Linear backbone */}
            <line x1="30" y1="115" x2="650" y2="115" stroke="#475569" strokeWidth="6" strokeLinecap="round" />

            {/* Tick marks */}
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const x = 30 + f * 620;
              return (
                <g key={f}>
                  <line x1={x} y1="110" x2={x} y2="124" stroke="#64748b" strokeWidth="1" />
                  <text x={x} y="138" textAnchor="middle" fill="#94a3b8" fontFamily="monospace" fontSize="9">
                    {Math.round(f * safeLen)} bp
                  </text>
                </g>
              );
            })}

            {/* ORFs */}
            {topOrfs.map((orf, idx) => {
              const x1 = 30 + (orf.start / safeLen) * 620;
              const x2 = 30 + (orf.end / safeLen) * 620;
              const y = 152 + (idx % 3) * 18;
              return (
                <g
                  key={`lorf-${idx}`}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setHovered(`ORF Frame ${orf.frame}: ${orf.start}..${orf.end} bp (${orf.length_aa} aa)`)
                  }
                  onMouseLeave={() => setHovered(null)}
                >
                  <rect
                    x={x1}
                    y={y}
                    width={Math.max(8, x2 - x1)}
                    height="12"
                    rx="4"
                    fill={orf.strand === "+" ? "#34d399" : "#38bdf8"}
                    opacity="0.9"
                  />
                  <text x={x1 + 4} y={y + 9} fill="#060b14" fontFamily="monospace" fontSize="8" fontWeight="700">
                    {orf.frame} ({orf.length_aa}aa)
                  </text>
                </g>
              );
            })}

            {/* Restriction cuts */}
            {flatCuts.map((cut, idx) => {
              const x = 30 + (cut.pos / safeLen) * 620;
              return (
                <g
                  key={`lcut-${idx}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(`Restriction Site: ${cut.enzyme} cuts at ${cut.pos} bp`)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <line x1={x} y1="78" x2={x} y2="112" stroke="#fbbf24" strokeWidth="1.5" />
                  <text x={x} y="72" textAnchor="middle" fill="#fde68a" fontFamily="monospace" fontSize="8">
                    {cut.enzyme}
                  </text>
                </g>
              );
            })}

            {/* CRISPR cut pins */}
            {topGuides.map((g, idx) => {
              const x = 30 + (g.cut_position_bp / safeLen) * 620;
              return (
                <circle
                  key={`lg-${idx}`}
                  cx={x}
                  cy="115"
                  r="4.5"
                  fill="#fb7185"
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setHovered(`CRISPR sgRNA (${g.strand}): ${g.spacer} · Cut @ ${g.cut_position_bp} bp · Score ${g.efficiency_score}`)
                  }
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
          </svg>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Forward ORF (+)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Reverse ORF (-)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Restriction Enzyme Cut</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> CRISPR Cleavage Site</span>
      </div>
    </div>
  );
}
