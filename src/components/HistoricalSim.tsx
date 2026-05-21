"use client";

import { useMemo, useState } from "react";
import PriceChart from "@/components/PriceChart";
import {
  formatUSD,
  getAvailableDates,
  getChartDataInRange,
  getSymbol,
  HISTORICAL_SYMBOLS,
  runHistoricalSimulation,
  type HistoricalSimResult,
} from "@/lib/historical";

export default function HistoricalSim() {
  const defaultSymbol = HISTORICAL_SYMBOLS[0];
  const dates = getAvailableDates(defaultSymbol);

  const [symbol, setSymbol] = useState(defaultSymbol.symbol);
  const [buyDate, setBuyDate] = useState(dates[0] ?? "2024-05-01");
  const [endDate, setEndDate] = useState(dates[dates.length - 1] ?? "2024-05-05");
  const [quantity, setQuantity] = useState(300);
  const [result, setResult] = useState<HistoricalSimResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stock = useMemo(() => getSymbol(symbol), [symbol]);
  const availableDates = useMemo(
    () => (stock ? getAvailableDates(stock) : []),
    [stock],
  );
  const chartData = useMemo(() => {
    if (!stock || !buyDate || !endDate || buyDate > endDate) return [];
    return getChartDataInRange(stock, buyDate, endDate);
  }, [stock, buyDate, endDate]);

  function handleSymbolChange(next: string) {
    setSymbol(next);
    const s = getSymbol(next);
    if (!s) return;
    const d = getAvailableDates(s);
    setBuyDate(d[0] ?? "");
    setEndDate(d[d.length - 1] ?? "");
    setResult(null);
    setError(null);
  }

  function handleSimulate() {
    const { result: sim, error: err } = runHistoricalSimulation({
      symbol,
      buyDate,
      endDate,
      quantity,
    });
    setResult(sim ?? null);
    setError(err ?? null);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">과거 구간 수익 시뮬레이션</h2>
        <p className="mt-1 text-sm text-slate-500">
          매수일 종가 기준 매수 → 종료일 종가 기준 평가. (MVP: TSLL, TSLA,
          NVDA · 2024년 5월 샘플 데이터)
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">종목</span>
            <select
              value={symbol}
              onChange={(e) => handleSymbolChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {HISTORICAL_SYMBOLS.map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.symbol} — {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">수량 (주)</span>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">매수일</span>
            <select
              value={buyDate}
              onChange={(e) => setBuyDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {availableDates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">종료일 (평가일)</span>
            <select
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {availableDates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={handleSimulate}
          className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          시뮬레이션 실행
        </button>

        {chartData.length > 0 && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">
              기간별 가격 차트 (USD)
            </h3>
            <PriceChart
              data={chartData}
              currency="USD"
              buyDate={buyDate}
              endDate={endDate}
            />
          </div>
        )}
      </section>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {result && (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5">
          <h3 className="font-semibold text-indigo-900">
            {result.symbol} · {result.quantity}주 · {result.holdingDays}일 보유
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white p-4 text-sm">
              <p className="text-slate-500">매수 ({result.buyDate})</p>
              <p className="mt-1 font-bold">
                {formatUSD(result.buyPrice)} × {result.quantity}주 ={" "}
                {formatUSD(result.cost)}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 text-sm">
              <p className="text-slate-500">종료 평가 ({result.endDate})</p>
              <p className="mt-1 font-bold">
                {formatUSD(result.endPrice)} × {result.quantity}주 ={" "}
                {formatUSD(result.endValue)}
              </p>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-white p-4">
            <p className="text-sm text-slate-500">손익 · 수익률</p>
            <p
              className={`mt-1 text-2xl font-bold ${
                result.profit >= 0 ? "text-red-600" : "text-blue-600"
              }`}
            >
              {result.profit >= 0 ? "+" : ""}
              {formatUSD(result.profit)} ({result.returnRate >= 0 ? "+" : ""}
              {result.returnRate.toFixed(2)}%)
            </p>
          </div>
        </section>
      )}

      <p className="text-xs text-slate-400">
        ※ 실제 과거 시세 API 연동 전 데모용 데이터입니다. 정확한 복기·투자
        판단에는 공식 시세를 사용하세요.
      </p>
    </div>
  );
}
