import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CareerRadar from "./CareerRadar";

const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function CareerCard({ career, onSimulate }) {
  const [expanded, setExpanded] = useState(false);

  const scoreEntries = Object.entries(career.scores);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-gradient-to-b from-slate-800/60 to-slate-900/60 border border-white/8 rounded-2xl overflow-hidden hover:border-white/15 transition-all duration-300 group"
      style={{ "--career-color": career.color }}
    >
      {/* Top accent bar */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${career.color}, transparent)` }} />

      <div className="p-5">
        {/* Title row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-bold text-white text-base leading-tight">{career.title}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{career.agency}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-lg font-bold" style={{ color: career.color }}>
              {fmt(career.medianSalary)}
            </div>
            <div className="text-[10px] text-slate-500">median/yr</div>
          </div>
        </div>

        {/* Score pills */}
        <div className="grid grid-cols-3 gap-1.5 mb-4">
          {scoreEntries.map(([key, val]) => (
            <div key={key} className="bg-white/5 rounded-lg px-2 py-1.5 text-center">
              <div className="text-xs font-bold" style={{ color: career.color }}>{val}</div>
              <div className="text-[9px] text-slate-500 leading-tight capitalize">
                {key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}
              </div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex-1 text-xs font-semibold py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-all duration-150"
          >
            {expanded ? "Show Less ↑" : "View Details ↓"}
          </button>
          <button
            onClick={() => onSimulate(career)}
            className="text-xs font-semibold py-2 px-3 rounded-lg transition-all duration-150 text-white"
            style={{ background: `linear-gradient(135deg, ${career.color}cc, ${career.color}88)` }}
          >
            Simulate →
          </button>
        </div>
      </div>

      {/* Expanded detail panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/8 p-5 space-y-5">
              {/* Radar */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Profile Radar</h4>
                <CareerRadar career={career} />
              </div>

              {/* Day in life */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Day in the Life</h4>
                <p className="text-sm text-slate-300 leading-relaxed">{career.dayInLife}</p>
              </div>

              {/* Skills */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {career.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs px-2.5 py-1 rounded-full border"
                      style={{ borderColor: `${career.color}50`, color: career.color, background: `${career.color}12` }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Growth path */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Growth Path</h4>
                <div className="flex flex-col gap-1">
                  {career.growthPath.map((step, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 text-white"
                        style={{ background: i === 0 ? career.color : `${career.color}55` }}
                      >
                        {i + 1}
                      </div>
                      <span className={i === 0 ? "text-white font-medium" : "text-slate-400"}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education & outlook */}
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Education</div>
                  <div className="text-xs text-slate-300">{career.education}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Job Outlook</div>
                  <div className="text-xs text-slate-300">{career.outlook}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Salary Range</div>
                  <div className="text-xs text-slate-300">{fmt(career.salaryRange[0])} – {fmt(career.salaryRange[1])}</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
