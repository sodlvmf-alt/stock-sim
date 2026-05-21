"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buyOneShare,
  calcReturnRate,
  calcStockValue,
  sellOneShare,
  type Holdings,
} from "@/lib/portfolio";
import PriceChart from "@/components/PriceChart";
import {
  formatKRW,
  formatPercent,
  INITIAL_CASH,
  STOCKS,
} from "@/lib/stocks";
import {
  cleanupPrefixRankings,
  clearRankings,
  loadNickname,
  loadPortfolio,
  prunePartialRankings,
  saveNickname,
  savePortfolio,
  upsertRanking,
  type RankingEntry,
} from "@/lib/storage";

export default function LiveTrading() {
  const [ready, setReady] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [savedNickname, setSavedNickname] = useState("");
  const [cash, setCash] = useState(INITIAL_CASH);
  const [holdings, setHoldings] = useState<Holdings>({});
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [rankingEnabled, setRankingEnabled] = useState(false);
  const [chartCode, setChartCode] = useState(STOCKS[0]?.code ?? "");
  const [message, setMessage] = useState<string | null>(null);

  const chartStock = STOCKS.find((s) => s.code === chartCode) ?? STOCKS[0];
  const liveChartData =
    chartStock?.history7d.map((d) => ({ date: d.date, price: d.price })) ?? [];

  const stockValue = useMemo(() => calcStockValue(holdings), [holdings]);
  const totalAssets = cash + stockValue;
  const returnRate = calcReturnRate(totalAssets);

  const syncRanking = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const list = upsertRanking({
        nickname: trimmed,
        returnRate,
        totalAssets,
        updatedAt: new Date().toISOString(),
      });
      setRankings(list);
    },
    [returnRate, totalAssets],
  );

  useEffect(() => {
    const saved = loadPortfolio();
    if (saved) {
      setCash(saved.cash);
      setHoldings(saved.holdings);
    }
    const stored = loadNickname();
    const name = stored || "";
    setNicknameInput(stored || "");
    setSavedNickname(stored || "");
    setRankingEnabled(Boolean(stored?.trim()));
    setRankings(
      stored?.trim() ? prunePartialRankings(stored) : cleanupPrefixRankings(),
    );
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    savePortfolio({ cash, holdings });
  }, [ready, cash, holdings]);

  const ownedList = STOCKS.filter(
    (s) => holdings[s.code] && holdings[s.code].quantity > 0,
  );

  function applyPortfolio(nextCash: number, nextHoldings: Holdings, msg: string) {
    setCash(nextCash);
    setHoldings(nextHoldings);
    setMessage(msg);
    if (rankingEnabled && savedNickname.trim()) {
      const nextReturn =
        ((nextCash + calcStockValue(nextHoldings) - INITIAL_CASH) / INITIAL_CASH) *
        100;
      const list = upsertRanking({
        nickname: savedNickname.trim(),
        returnRate: nextReturn,
        totalAssets: nextCash + calcStockValue(nextHoldings),
        updatedAt: new Date().toISOString(),
      });
      setRankings(list);
    }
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
    const name = nicknameInput.trim();
    if (!name) {
      setMessage("닉네임을 입력한 뒤 저장해 주세요.");
      return;
    }
    setNicknameInput(name);
    setSavedNickname(name);
    setRankingEnabled(true);
    saveNickname(name);
    setRankings(prunePartialRankings(name));
    syncRanking(name);
    setMessage(`닉네임 "${name}" 저장 · 랭킹에 반영했습니다.`);
  }

  function handleReset() {
    setCash(INITIAL_CASH);
    setHoldings({});
    setMessage("포트폴리오를 초기화했습니다. (1,000만 원)");
    savePortfolio({ cash: INITIAL_CASH, holdings: {} });
    if (rankingEnabled && savedNickname.trim()) syncRanking(savedNickname);
  }

  function handleClearRankings() {
    setRankings(clearRankings());
    setRankingEnabled(false);
    setSavedNickname("");
    setNicknameInput("");
    saveNickname("");
    setMessage("랭킹 목록을 비웠습니다. 닉네임을 다시 저장하면 랭킹에 등록됩니다.");
  }

  if (!ready) {
    return (
      <p className="py-12 text-center text-slate-500">불러오는 중…</p>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        본 서비스는 모의투자 시뮬레이션입니다. 실제 투자 손익과 무관하며, 투자
        권유가 아닙니다.
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold">내 닉네임</h2>
        <p className="mt-1 text-sm text-slate-500">
          <strong>저장</strong> 버튼을 눌러야 랭킹에 등록됩니다. (입력만으로는
          등록되지 않음)
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={nicknameInput}
            onChange={(e) => setNicknameInput(e.target.value)}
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
        {savedNickname && (
          <p className="mt-2 text-xs text-slate-500">
            랭킹 등록 이름: <strong>{savedNickname}</strong>
          </p>
        )}
      </section>

      {message && (
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
          {message}
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">가상 현금</p>
          <p className="mt-1 text-2xl font-bold text-blue-700">
            {formatKRW(cash)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">주식 평가액</p>
          <p className="mt-1 text-2xl font-bold">{formatKRW(stockValue)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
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

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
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
                    {stock.name} · {h.quantity}주 (평단 {formatKRW(h.avgPrice)})
                  </span>
                  <span
                    className={profit >= 0 ? "text-red-600" : "text-blue-600"}
                  >
                    평가 {formatKRW(evalAmount)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">종목 가격 차트 (최근 7일)</h2>
            <select
              value={chartCode}
              onChange={(e) => setChartCode(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              {STOCKS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3">
            <PriceChart data={liveChartData} currency="KRW" height={260} />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            예시 데이터 · 실시간 시세 API 연동 전
          </p>
        </section>

        <section
          className="flex h-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500"
          aria-label="광고 배너 자리"
        >
        광고 배너 자리 (AdSense 연동 예정)
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3">
          <h2 className="font-semibold">종목 목록 (10개)</h2>
          <p className="text-sm text-slate-500">한 번에 1주씩 매수 · 매도</p>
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

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">수익률 랭킹</h2>
          <button
            type="button"
            onClick={handleClearRankings}
            className="text-xs text-slate-500 underline hover:text-slate-800"
          >
            랭킹 초기화
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-500">
          이 브라우저에 저장된 기록입니다. 닉네임은 <strong>저장</strong> 후
          매매 시 수익률이 갱신됩니다.
        </p>
        {rankings.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            닉네임 저장 후 거래하면 랭킹에 표시됩니다.
          </p>
        ) : (
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            {rankings.map((r, i) => (
              <li
                key={`${r.nickname}-${r.updatedAt}`}
                className={
                  r.nickname === savedNickname
                    ? "font-medium text-indigo-700"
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
    </div>
  );
}
