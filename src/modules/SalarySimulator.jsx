import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";
import { careers } from "../data/careers";

const fmt = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const fmtCompact = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

function buildProjection({ startSalary, raiseRate, investRate, years }) {
  const data = [];
  let salary = startSalary;
  let totalInvested = 0;
  let portfolio = 0;
  const annualReturn = 0.07; // 7% market return assumption

  for (let y = 0; y <= years; y++) {
    const yearlyContribution = salary * (investRate / 100);
    if (y > 0) {
      portfolio = (portfolio + yearlyContribution) * (1 + annualReturn);
      totalInvested += yearlyContribution;
      salary = salary * (1 + raiseRate / 100);
    }
    data.push({
      year: y,
      salary: Math.round(salary),
      portfolio: Math.round(portfolio),
      totalInvested: Math.round(totalInvested),
      growth: Math.round(portfolio - totalInvested),
    });
  }
  return data;
}

function AnimatedMoney({ value, color }) {
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) => fmt(Math.round(v)));
  const [display, setDisplay] = useState("$0");

  useEffect(() => {
    const controls = animate(motionVal, value, { duration: 1.6, ease: "easeOut" });
    const unsub = rounded.on("change", setDisplay);
    return () => {
      controls.stop();
      unsub();
    };
  }, [value]);

  return (
    <motion.span
      key={value}
      initial={{ scale: 0.92 }}
      animate={{ scale: 1 }}
      className="font-bold tabular-nums"
      style={{ color }}
    >
      {display}
    </motion.span>
  );
}

function SliderInput({ label, value, onChange, min, max, step, format, color }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs text-slate-400 font-medium">{label}</label>
        <span className="text-sm font-bold text-white">{format ? format(value) : value}</span>
      </div>
      <div className="relative h-2 bg-white/10 rounded-full">
        <div
          className="absolute h-full rounded-full transition-all duration-150"
          style={{
            width: `${((value - min) / (max - min)) * 100}%`,
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
      </div>
      <div className="flex justify-between text-[10px] text-slate-600 mt-1">
        <span>{format ? format(min) : min}</span>
        <span>{format ? format(max) : max}</span>
      </div>
    </div>
  );
}

function CareerSelector({ selected, onChange, color, label }) {
  return (
    <div>
      <label className="text-xs text-slate-400 font-medium block mb-1.5">{label}</label>
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/60 transition-all cursor-pointer appearance-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 10px center",
          backgroundSize: "16px",
        }}
      >
        {careers.map((c) => (
          <option key={c.id} value={c.id} style={{ background: "#1e293b" }}>
            {c.title} — {fmt(c.medianSalary)}
          </option>
        ))}
      </select>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-white/10 rounded-xl p-3 shadow-2xl min-w-[180px]">
        <p className="text-slate-400 text-xs font-medium mb-2">Year {label}</p>
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-xs text-slate-300">{p.name}</span>
            <span className="text-xs font-bold ml-auto" style={{ color: p.color }}>
              {fmtCompact(p.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

function SimPanel({ career, params, onChange, colorOverride, label }) {
  const projection = buildProjection({
    startSalary: params.salary,
    raiseRate: params.raiseRate,
    investRate: params.investRate,
    years: params.years,
  });
  const finalRow = projection[projection.length - 1];
  const color = colorOverride || career.color;

  return (
    <div className="flex flex-col gap-5">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Final Portfolio", value: finalRow.portfolio, key: "portfolio" },
          { label: "Final Salary", value: finalRow.salary, key: "salary" },
          { label: "Total Invested", value: finalRow.totalInvested, key: "invested" },
          { label: "Investment Growth", value: finalRow.growth, key: "growth" },
        ].map((s) => (
          <div key={s.key} className="bg-white/5 rounded-xl p-3 border border-white/5">
            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{s.label}</div>
            <AnimatedMoney value={s.value} color={color} />
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-4">
        <CareerSelector
          selected={career.id}
          onChange={(id) => {
            const c = careers.find((x) => x.id === id);
            onChange({ ...params, salary: c.medianSalary, _careerId: id });
          }}
          color={color}
          label={label}
        />

        <SliderInput
          label="Starting Salary"
          value={params.salary}
          onChange={(v) => onChange({ ...params, salary: v })}
          min={40000}
          max={250000}
          step={1000}
          format={fmt}
          color={color}
        />
        <SliderInput
          label="Annual Raise %"
          value={params.raiseRate}
          onChange={(v) => onChange({ ...params, raiseRate: v })}
          min={0}
          max={15}
          step={0.5}
          format={(v) => `${v}%`}
          color={color}
        />
        <SliderInput
          label="Investment Rate (% of salary)"
          value={params.investRate}
          onChange={(v) => onChange({ ...params, investRate: v })}
          min={1}
          max={50}
          step={1}
          format={(v) => `${v}%`}
          color={color}
        />
        <SliderInput
          label="Years"
          value={params.years}
          onChange={(v) => onChange({ ...params, years: v })}
          min={5}
          max={40}
          step={1}
          format={(v) => `${v} yrs`}
          color={color}
        />
      </div>

      {/* Money box animation */}
      <MoneyBox finalValue={finalRow.portfolio} color={color} years={params.years} />
    </div>
  );
}

function MoneyBox({ finalValue, color, years }) {
  const [animating, setAnimating] = useState(false);
  const [currentVal, setCurrentVal] = useState(0);
  const intervalRef = useRef(null);

  const runAnimation = useCallback(() => {
    if (animating) return;
    setAnimating(true);
    setCurrentVal(0);
    let step = 0;
    const totalSteps = 50;
    intervalRef.current = setInterval(() => {
      step++;
      setCurrentVal(Math.round((step / totalSteps) ** 2 * finalValue));
      if (step >= totalSteps) {
        clearInterval(intervalRef.current);
        setCurrentVal(finalValue);
        setAnimating(false);
      }
    }, 40);
  }, [finalValue, animating]);

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  const fillPct = Math.min(100, (currentVal / finalValue) * 100);

  return (
    <div className="bg-white/3 border border-white/8 rounded-xl p-4 text-center">
      <p className="text-xs text-slate-400 mb-3">Wealth Accumulation Over {years} Years</p>

      {/* Box */}
      <div className="relative w-28 h-28 mx-auto mb-3">
        {/* Outer box */}
        <div
          className="absolute inset-0 rounded-2xl border-2 overflow-hidden"
          style={{ borderColor: `${color}60` }}
        >
          {/* Fill level */}
          <motion.div
            className="absolute bottom-0 left-0 right-0"
            animate={{ height: `${fillPct}%` }}
            transition={{ duration: 0.05 }}
            style={{ background: `linear-gradient(0deg, ${color}80, ${color}30)` }}
          />
          {/* Shimmer */}
          {animating && (
            <motion.div
              className="absolute inset-0"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
              style={{
                background: `linear-gradient(90deg, transparent, ${color}30, transparent)`,
              }}
            />
          )}
        </div>

        {/* Coin pile icons */}
        <div className="absolute inset-0 flex items-center justify-center text-2xl">
          {fillPct < 30 ? "🪙" : fillPct < 60 ? "💰" : fillPct < 90 ? "💎" : "🏆"}
        </div>
      </div>

      <div className="text-xl font-bold tabular-nums mb-3" style={{ color }}>
        {fmt(currentVal)}
      </div>

      <button
        onClick={runAnimation}
        disabled={animating}
        className="text-xs font-semibold px-4 py-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white"
        style={{
          background: animating
            ? "rgba(255,255,255,0.05)"
            : `linear-gradient(135deg, ${color}cc, ${color}66)`,
        }}
      >
        {animating ? "Accumulating..." : "▶ Animate Wealth"}
      </button>
    </div>
  );
}

export default function SalarySimulator({ initialCareer }) {
  const defaultCareer = initialCareer || careers[0];

  const [params1, setParams1] = useState({
    salary: defaultCareer.medianSalary,
    raiseRate: 3,
    investRate: 15,
    years: 30,
    _careerId: defaultCareer.id,
  });

  const [params2, setParams2] = useState({
    salary: careers[5].medianSalary,
    raiseRate: 3,
    investRate: 15,
    years: 30,
    _careerId: careers[5].id,
  });

  const [compareMode, setCompareMode] = useState(false);

  const career1 = careers.find((c) => c.id === params1._careerId) || careers[0];
  const career2 = careers.find((c) => c.id === params2._careerId) || careers[5];

  const proj1 = buildProjection({
    startSalary: params1.salary,
    raiseRate: params1.raiseRate,
    investRate: params1.investRate,
    years: params1.years,
  });

  const proj2 = buildProjection({
    startSalary: params2.salary,
    raiseRate: params2.raiseRate,
    investRate: params2.investRate,
    years: params2.years,
  });

  const maxYears = compareMode ? Math.max(params1.years, params2.years) : params1.years;

  const chartData = Array.from({ length: maxYears + 1 }, (_, i) => ({
    year: i,
    portfolio1: proj1[Math.min(i, proj1.length - 1)]?.portfolio ?? 0,
    portfolio2: compareMode ? proj2[Math.min(i, proj2.length - 1)]?.portfolio ?? 0 : undefined,
    salary1: proj1[Math.min(i, proj1.length - 1)]?.salary ?? 0,
    salary2: compareMode ? proj2[Math.min(i, proj2.length - 1)]?.salary ?? 0 : undefined,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 text-xs text-emerald-400 font-medium mb-4">
          <span>📈</span> Compound Growth Calculator
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 leading-tight">
          Salary Simulator
        </h1>
        <p className="text-slate-400 max-w-2xl text-sm sm:text-base">
          Model your long-term wealth accumulation. Assumes 7% avg annual market return on invested savings.
          Compare two career paths side-by-side.
        </p>
      </motion.div>

      {/* Compare toggle */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setCompareMode(!compareMode)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
            compareMode
              ? "bg-indigo-600/30 border-indigo-500/50 text-indigo-300"
              : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>{compareMode ? "✓" : "+"}</span>
          {compareMode ? "Comparing Two Careers" : "Compare Two Careers"}
        </button>
        {compareMode && (
          <span className="text-xs text-slate-500">Side-by-side projection with independent parameters</span>
        )}
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.4fr] gap-6 mb-8">
        {/* Left: controls */}
        <div className={`grid gap-5 ${compareMode ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-1" : "grid-cols-1"}`}>
          <div className="bg-slate-800/40 border border-white/8 rounded-2xl p-5">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full mb-4"
              style={{ background: `${career1.color}20`, color: career1.color }}
            >
              ● Career A
            </div>
            <SimPanel career={career1} params={params1} onChange={setParams1} label="Select Career A" />
          </div>

          {compareMode && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/40 border border-white/8 rounded-2xl p-5"
            >
              <div
                className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full mb-4"
                style={{ background: `${career2.color}20`, color: career2.color }}
              >
                ● Career B
              </div>
              <SimPanel career={career2} params={params2} onChange={setParams2} colorOverride={career2.color} label="Select Career B" />
            </motion.div>
          )}
        </div>

        {/* Right: charts */}
        <div className="flex flex-col gap-5">
          {/* Portfolio growth chart */}
          <div className="bg-slate-800/40 border border-white/8 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-1">Portfolio Value Over Time</h3>
            <p className="text-xs text-slate-500 mb-4">Invested savings compounding at 7% annual return</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={(v) => `Yr ${v}`}
                />
                <YAxis
                  tickFormatter={fmtCompact}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={65}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) =>
                    value === "portfolio1"
                      ? career1.title
                      : career2.title
                  }
                  wrapperStyle={{ fontSize: "12px", color: "#94a3b8" }}
                />
                <Line
                  type="monotone"
                  dataKey="portfolio1"
                  stroke={career1.color}
                  strokeWidth={2.5}
                  dot={false}
                  name="portfolio1"
                  activeDot={{ r: 5, fill: career1.color }}
                />
                {compareMode && (
                  <Line
                    type="monotone"
                    dataKey="portfolio2"
                    stroke={career2.color}
                    strokeWidth={2.5}
                    dot={false}
                    strokeDasharray="6 3"
                    name="portfolio2"
                    activeDot={{ r: 5, fill: career2.color }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Salary growth chart */}
          <div className="bg-slate-800/40 border border-white/8 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-1">Salary Growth Over Time</h3>
            <p className="text-xs text-slate-500 mb-4">Annual salary with compounding raises</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="year" tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v) => `Yr ${v}`} />
                <YAxis
                  tickFormatter={fmtCompact}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={65}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => (value === "salary1" ? career1.title : career2.title)}
                  wrapperStyle={{ fontSize: "12px", color: "#94a3b8" }}
                />
                <Line
                  type="monotone"
                  dataKey="salary1"
                  stroke={career1.color}
                  strokeWidth={2}
                  dot={false}
                  name="salary1"
                />
                {compareMode && (
                  <Line
                    type="monotone"
                    dataKey="salary2"
                    stroke={career2.color}
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="6 3"
                    name="salary2"
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Summary comparison */}
          {compareMode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/40 border border-white/8 rounded-2xl p-5"
            >
              <h3 className="text-sm font-bold text-white mb-4">Head-to-Head Summary</h3>
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div />
                <div className="font-bold" style={{ color: career1.color }}>Career A</div>
                <div className="font-bold" style={{ color: career2.color }}>Career B</div>

                {[
                  ["Career", career1.title, career2.title],
                  ["Starting Salary", fmt(params1.salary), fmt(params2.salary)],
                  ["Final Salary", fmt(proj1[proj1.length - 1].salary), fmt(proj2[proj2.length - 1].salary)],
                  ["Total Invested", fmt(proj1[proj1.length - 1].totalInvested), fmt(proj2[proj2.length - 1].totalInvested)],
                  ["Final Portfolio", fmt(proj1[proj1.length - 1].portfolio), fmt(proj2[proj2.length - 1].portfolio)],
                  ["Investment Growth", fmt(proj1[proj1.length - 1].growth), fmt(proj2[proj2.length - 1].growth)],
                ].map(([label, v1, v2]) => (
                  <>
                    <div key={label + "-l"} className="text-slate-500 text-left">{label}</div>
                    <div key={label + "-1"} className="text-white font-medium">{v1}</div>
                    <div key={label + "-2"} className="text-white font-medium">{v2}</div>
                  </>
                ))}
              </div>

              <div className="mt-4 p-3 rounded-xl bg-white/5 text-xs text-slate-400">
                <span className="font-bold text-white">
                  {proj1[proj1.length - 1].portfolio > proj2[proj2.length - 1].portfolio
                    ? career1.title
                    : career2.title}
                </span>{" "}
                generates{" "}
                <span className="font-bold text-emerald-400">
                  {fmt(
                    Math.abs(proj1[proj1.length - 1].portfolio - proj2[proj2.length - 1].portfolio)
                  )}
                </span>{" "}
                more in total portfolio value over the simulation period.
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-slate-600 text-center border-t border-white/5 pt-6">
        Assumes 7% average annual market return (historical S&P 500 avg). For illustrative purposes only.
        Does not account for taxes, inflation, or variable market conditions.
      </p>
    </div>
  );
}
