import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { radarAxes } from "../data/careers";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-sm shadow-xl">
        <span className="text-white font-semibold">{payload[0].payload.axis}</span>
        <span className="text-indigo-400 ml-2 font-bold">{payload[0].value}/10</span>
      </div>
    );
  }
  return null;
};

export default function CareerRadar({ career }) {
  const data = radarAxes.map((ax) => ({
    axis: ax.label,
    value: career.scores[ax.key],
    fullMark: 10,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke="rgba(255,255,255,0.08)" />
        <PolarAngleAxis
          dataKey="axis"
          tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 500 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 10]}
          tick={{ fill: "#475569", fontSize: 9 }}
          tickCount={6}
        />
        <Radar
          name={career.title}
          dataKey="value"
          stroke={career.color}
          fill={career.color}
          fillOpacity={0.18}
          strokeWidth={2}
          dot={{ fill: career.color, r: 3 }}
        />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
