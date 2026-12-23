import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function LanguagePerformanceChart({
  data = [],
  title = 'Language Performance Overview',
  subtitle = 'Scores across evaluated languages (0–100)',
  xKey = 'language',
  dataKey = 'score',
  barName = 'Score',
  emptyMessage = 'No evaluation scores available yet.',
}) {
  const validRows = data.filter(
    (item) => item[dataKey] !== null && item[dataKey] !== undefined
  );

  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>

      {validRows.length === 0 ? (
        <div className="mt-6 flex h-60 items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#05070e] px-4 text-center text-xs text-slate-400">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={validRows}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
                vertical={false}
              />
              <XAxis
                dataKey={xKey}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0, 100]}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }}
                contentStyle={{
                  backgroundColor: '#0a0d16',
                  borderColor: '#334155',
                  borderRadius: '0.5rem',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey={dataKey}
                name={barName}
                fill="#7c3aed"
                radius={[6, 6, 0, 0]}
                maxBarSize={52}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
