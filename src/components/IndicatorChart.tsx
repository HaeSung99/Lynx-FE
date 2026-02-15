import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { StockPriceItem } from '../types/api';

type ChartDataPoint = Record<string, number | string>;

function toChartData(
  data: StockPriceItem[],
  keys: (keyof StockPriceItem)[]
): ChartDataPoint[] {
  const sorted = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  return sorted.map((d) => {
    const dateStr =
      typeof d.date === 'string'
        ? d.date
        : (d.date as unknown as Date)?.toISOString?.() ?? '';
    const ymd = dateStr.slice(0, 10);
    const row: ChartDataPoint = { date: ymd ? ymd.slice(5) : '' };
    keys.forEach((k) => {
      const v = d[k];
      row[k as string] = typeof v === 'number' ? v : Number(v) ?? 0;
    });
    return row;
  });
}

interface IndicatorChartProps {
  data: StockPriceItem[];
  lines: { key: keyof StockPriceItem; color: string; name: string }[];
  height?: number;
}

export default function IndicatorChart({
  data,
  lines,
  height = 180,
}: IndicatorChartProps) {
  const keys = lines.map((l) => l.key);
  const chartData = toChartData(data, keys);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 10 }} />
        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} width={45} />
        <Tooltip
          formatter={(value: number) => [value?.toLocaleString(), '']}
          labelFormatter={(label) => `날짜: ${label}`}
        />
        <Legend />
        {lines.map(({ key, color, name }) => (
          <Line
            key={String(key)}
            type="monotone"
            dataKey={key}
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            name={name}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
