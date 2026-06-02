import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import { careers } from "../data/careers";

const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 0 }).format(n);

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-slate-800 border border-white/10 rounded-xl p-3 shadow-2xl text-sm min-w-[180px]">
        <p className="text-white font-bold mb-1">{d.title}</p>
        <p className="text-slate-400 text-xs mb-2">{d.agency}</p>
        <p className="font-bold text-lg" style={{ color: d.color }}>
          {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(d.medianSalary)}
        </p>
        <p className="text-slate-500 text-xs">Median Annual Salary (BLS 2024)</p>
      </div>
    );
  }
  return null;
};

export default function SalaryBarChart({ highlighted }) {
  const sorted = [...careers].sort((a, b) => b.medianSalary - a.medianSalary);

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={360}>
        <BarChart
          data={sorted}
          margin={{ top: 20, right: 20, bottom: 80, left: 20 }}
          barCategoryGap="18%"
        >
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="title"
            tick={{ fill: "#64748b", fontSize: 10 }}
            angle={-40}
            textAnchor="end"
            interval={0}
            height={80}
          />
          <YAxis
            tickFormatter={fmt}
            tick={{ fill: "#64748b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Bar dataKey="medianSalary" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {sorted.map((entry) => (
              <Cell
                key={entry.id}
                fill={entry.color}
                opacity={highlighted && highlighted !== entry.id ? 0.35 : 1}
                style={{ filter: highlighted === entry.id ? `drop-shadow(0 0 8px ${entry.color}80)` : "none" }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-center text-[11px] text-slate-600 -mt-2">Source: U.S. Bureau of Labor Statistics, Occupational Outlook Handbook 2024</p>
    </div>
  );
}
