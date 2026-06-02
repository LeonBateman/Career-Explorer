import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { careers } from "../data/careers";
import CareerCard from "../components/CareerCard";
import SalaryBarChart from "../components/SalaryBarChart";
import FilterBar from "../components/FilterBar";

export default function CareerExplorer({ onSimulate }) {
  const [sortBy, setSortBy] = useState("medianSalary");
  const [sortDir, setSortDir] = useState("desc");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid"); // grid | chart

  const filtered = useMemo(() => {
    let list = careers.filter(
      (c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.agency.toLowerCase().includes(search.toLowerCase())
    );
    list.sort((a, b) => {
      const aVal = sortBy === "medianSalary" ? a.medianSalary : a.scores[sortBy];
      const bVal = sortBy === "medianSalary" ? b.medianSalary : b.scores[sortBy];
      return sortDir === "asc" ? aVal - bVal : bVal - aVal;
    });
    return list;
  }, [sortBy, sortDir, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-xs text-indigo-400 font-medium mb-4">
          <span>🎓</span> UW Tacoma · Economics & Policy Analysis
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 leading-tight">
          Career Explorer
        </h1>
        <p className="text-slate-400 max-w-2xl text-sm sm:text-base">
          Explore 13 career paths for economics & policy graduates. Compare salaries, growth potential,
          and day-in-the-life realities. Data from BLS Occupational Outlook Handbook 2024.
        </p>
      </motion.div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1">
          <FilterBar
            sortBy={sortBy} setSortBy={setSortBy}
            sortDir={sortDir} setSortDir={setSortDir}
            search={search} setSearch={setSearch}
          />
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
          {[["grid", "⊞ Grid"], ["chart", "📊 Chart"]].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                view === id ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Salary Bar Chart View */}
      <AnimatePresence mode="wait">
        {view === "chart" && (
          <motion.div
            key="chart"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-slate-800/40 border border-white/8 rounded-2xl p-6 mb-8"
          >
            <h2 className="text-base font-bold text-white mb-1">Median Annual Salary Comparison</h2>
            <p className="text-xs text-slate-400 mb-5">All 13 career paths — sorted by salary descending</p>
            <SalaryBarChart />
          </motion.div>
        )}

        {view === "grid" && (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Stats bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: "Careers Tracked", value: "13" },
                {
                  label: "Highest Salary",
                  value: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" }).format(
                    Math.max(...careers.map((c) => c.medianSalary))
                  ),
                },
                {
                  label: "Avg Median Salary",
                  value: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" }).format(
                    Math.round(careers.reduce((s, c) => s + c.medianSalary, 0) / careers.length)
                  ),
                },
                { label: "Data Source", value: "BLS 2024" },
              ].map((stat) => (
                <div key={stat.label} className="bg-white/5 border border-white/8 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-indigo-400">{stat.value}</div>
                  <div className="text-[11px] text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filtered.map((career, i) => (
                  <motion.div
                    key={career.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <CareerCard career={career} onSimulate={onSimulate} />
                  </motion.div>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="col-span-3 text-center py-16 text-slate-500">
                  No careers match "{search}"
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
