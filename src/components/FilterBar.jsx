import { radarAxes } from "../data/careers";

const SORT_OPTIONS = [
  { value: "medianSalary", label: "Median Salary" },
  ...radarAxes.map((a) => ({ value: a.key, label: a.label })),
];

export default function FilterBar({ sortBy, setSortBy, sortDir, setSortDir, search, setSearch }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[180px]">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
        <input
          type="text"
          placeholder="Search careers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:bg-white/8 transition-all"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs text-slate-400 whitespace-nowrap">Sort by</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/60 transition-all cursor-pointer appearance-none pr-8 relative"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center", backgroundSize: "16px" }}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} style={{ background: "#1e293b" }}>{o.label}</option>
          ))}
        </select>
      </div>

      <button
        onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white hover:bg-white/10 transition-all w-[44px] text-center"
        title={sortDir === "asc" ? "Ascending" : "Descending"}
      >
        {sortDir === "asc" ? "↑" : "↓"}
      </button>
    </div>
  );
}
