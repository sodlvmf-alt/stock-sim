"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ChartPoint = {
  date: string;
  price: number;
  label?: string;
};

type PriceChartProps = {
  data: ChartPoint[];
  currency?: "KRW" | "USD";
  buyDate?: string;
  endDate?: string;
  height?: number;
};

function formatPrice(value: number, currency: "KRW" | "USD") {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  }
  return `${value.toLocaleString("ko-KR")}원`;
}

export default function PriceChart({
  data,
  currency = "KRW",
  buyDate,
  endDate,
  height = 280,
}: PriceChartProps) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        표시할 차트 데이터가 없습니다.
      </p>
    );
  }

  const buyPoint = buyDate ? data.find((d) => d.date === buyDate) : undefined;
  const endPoint = endDate ? data.find((d) => d.date === endDate) : undefined;

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#64748b" }}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#64748b" }}
            tickFormatter={(v) =>
              currency === "USD"
                ? `$${v}`
                : `${Math.round(v / 1000)}k`
            }
            domain={["auto", "auto"]}
          />
          <Tooltip
            formatter={(value) =>
              formatPrice(Number(value), currency)
            }
            labelFormatter={(label) => `날짜: ${label}`}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#4f46e5"
            strokeWidth={2}
            dot={{ r: 3, fill: "#4f46e5" }}
            activeDot={{ r: 5 }}
          />
          {buyDate && (
            <ReferenceLine
              x={buyDate}
              stroke="#dc2626"
              strokeDasharray="4 4"
              label={{ value: "매수일", position: "top", fontSize: 11 }}
            />
          )}
          {endDate && endDate !== buyDate && (
            <ReferenceLine
              x={endDate}
              stroke="#2563eb"
              strokeDasharray="4 4"
              label={{ value: "종료일", position: "top", fontSize: 11 }}
            />
          )}
          {buyPoint && (
            <ReferenceDot
              x={buyPoint.date}
              y={buyPoint.price}
              r={6}
              fill="#dc2626"
              stroke="#fff"
              strokeWidth={2}
            />
          )}
          {endPoint && (
            <ReferenceDot
              x={endPoint.date}
              y={endPoint.price}
              r={6}
              fill="#2563eb"
              stroke="#fff"
              strokeWidth={2}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
