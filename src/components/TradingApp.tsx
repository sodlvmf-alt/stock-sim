"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buyOneShare,
  calcReturnRate,
  calcStockValue,
  sellOneShare,
  type Holdings,
} from "@/lib/portfolio";
import {
  formatKRW,
  formatPercent,
  INITIAL_CASH,
  STOCKS,
} from "@/lib/stocks";
import {
  loadNickname,
  loadPortfolio,
  loadRankings,
  saveNickname,
  savePortfolio,
  upsertRanking,
  type RankingEntry,
} from "@/lib/storage";

export default function TradingApp() {
  const [ready, setReady] = useState(false);
  const [nickname, setNickname] = useState("");
  const [cash, setCash] = useState(INITIAL_CASH);
  const [holdings, setHoldings] = useState<Holdings>({});
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadPortfolio();
    if (saved) {
      setCash(saved.cash);
      setHoldings(saved.holdings);
    }
    setNickname(loadNickname() || "나");
    setRankings(loadRankings());
    setReady(true);
  }, []);

  const stockValue = useMemo(() => calcStockValue(holdings), [holdings]);
  const totalAssets = cash + stockValue;
  const returnRate = calcReturnRate(totalAssets);

  useEffect(() => {
    if (!ready) return;
    savePortfolio({ cash, holdings });
  }, [ready, cash, holdings]);

  useEffect(() => {
    if (!ready || !nickname.trim()) return;
    const list = upsertRanking({
      nickname: nickname.trim(),
      returnRate,
      totalAssets,
      updatedAt: new Date().toISOString(),
    });
    setRankings(list);
  }, [ready, nickname, returnRate, totalAssets]);

  const ownedList = STOCKS.filter(
    (s) => holdings[s.code] && holdings[s.code].quantity > 0,
  );

  function applyPortfolio(nextCash: number, nextHoldings: Holdings, msg: string) {
    setCash(nextCash);
    setHoldings(nextHoldings);
    setMessage(msg);
  }

  function handleBuy(code: string, price: number) {
    const result = buyOneShare(cash, holdings, code, price);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    applyPortfolio(result.cash, result.holdings, "1주 매수했습니다.");
  }

  function handleSell(code: string, price: number) {
    const result = sellOneShare(cash, holdings, code, price);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    applyPortfolio(result.cash, result.holdings, "1주 매도했습니다.");
  }

  function handleNicknameSave() {
    const name = nickname.trim() || "나";
    setNickname(name);
    saveNickname(name);
    setMessage(`닉네임을 "${name}"(으)로 저장했습니다.`);
  }

  function handleReset() {
    setCash(INITIAL_CASH);
    setHoldings({});
    setMessage("포트폴리오를 초기화했습니다. (1,000만 원)");
    savePortfolio({ cash: INITIAL_CASH, holdings: {} });
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-600">
        불러오는 중…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold">모의투자 시뮬레이터</h1>
            <p className="text-sm text-slate-500">MVP · 교육용 (실제 투자 아님)</p>
          </div>
          <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-800">
            4단계: 저장 · 랭킹
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          본 서비스는 모의투자 시뮬레이션입니다. 실제 투자 손익과 무관하며,
          투자 권유가 아닙니다.
        </p>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">내 닉네임</h2>
          <p className="mt-1 text-sm text-slate-500">
            이 브라우저에 저장됩니다. 새로고침해도 유지됩니다.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleNicknameSave()}
              placeholder="예: 네트워크왕"
              maxLength={20}
              className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={handleNicknameSave}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
            >
              저장
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
            >
              1,000만 원으로 초기화
            </button>
          </div>
        </section>

        {message && (
          <p className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm">
            {message}
          </p>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">가상 현금</p>
            <p className="mt-1 text-2xl font-bold text-blue-700">
              {formatKRW(cash)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">주식 평가액</p>
            <p className="mt-1 text-2xl font-bold">{formatKRW(stockValue)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">총 자산 · 수익률</p>
            <p className="mt-1 text-2xl font-bold">{formatKRW(totalAssets)}</p>
            <p
              className={`text-sm font-medium ${
                returnRate >= 0 ? "text-red-600" : "text-blue-600"
              }`}
            >
              수익률 {formatPercent(returnRate)}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">내 보유 종목</h2>
          {ownedList.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              아직 보유한 주식이 없습니다. 아래에서 매수해 보세요.
            </p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {ownedList.map((stock) => {
                const h = holdings[stock.code];
                const evalAmount = stock.price * h.quantity;
                const profit = evalAmount - h.avgPrice * h.quantity;
                return (
                  <li key={stock.code} className="flex justify-between gap-2">
                    <span>
                      {stock.name} · {h.quantity}주 (평단{" "}
                      {formatKRW(h.avgPrice)})
                    </span>
                    <span
                      className={
                        profit >= 0 ? "text-red-600" : "text-blue-600"
                      }
                    >
                      평가 {formatKRW(evalAmount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          className="flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500"
          aria-label="광고 배너 자리"
        >
          광고 배너 자리 (728×90 등 — 5단계: 인터넷 배포 / 6단계: AdSense)
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="font-semibold">종목 목록 (10개)</h2>
            <p className="text-sm text-slate-500">
              한 번에 1주씩 매수 · 매도합니다
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2 font-medium">종목</th>
                  <th className="px-4 py-2 font-medium text-right">현재가</th>
                  <th className="px-4 py-2 font-medium text-right">등락</th>
                  <th className="px-4 py-2 font-medium text-right">보유</th>
                  <th className="px-4 py-2 font-medium text-right">거래</th>
                </tr>
              </thead>
              <tbody>
                {STOCKS.map((stock) => {
                  const qty = holdings[stock.code]?.quantity ?? 0;
                  return (
                    <tr
                      key={stock.code}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{stock.name}</div>
                        <div className="text-slate-500">{stock.code}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {formatKRW(stock.price)}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-medium ${
                          stock.changePercent >= 0
                            ? "text-red-600"
                            : "text-blue-600"
                        }`}
                      >
                        {formatPercent(stock.changePercent)}
                      </td>
                      <td className="px-4 py-3 text-right">{qty}주</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleBuy(stock.code, stock.price)}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                          >
                            매수 1주
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSell(stock.code, stock.price)}
                            disabled={qty === 0}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            매도 1주
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">수익률 랭킹</h2>
          <p className="mt-2 text-sm text-slate-500">
            같은 PC·브라우저에서 플레이한 기록입니다. (다른 사람과 공유는
            5단계 배포 후)
          </p>
          {rankings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              거래하면 자동으로 랭킹에 반영됩니다.
            </p>
          ) : (
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
              {rankings.map((r, i) => (
                <li
                  key={r.nickname}
                  className={
                    r.nickname === nickname.trim()
                      ? "font-medium text-violet-800"
                      : ""
                  }
                >
                  {r.nickname} — {formatPercent(r.returnRate)}
                  {i === 0 && " 🏆"}
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>
    </div>
  );
}
