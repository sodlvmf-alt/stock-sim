import type { Holdings } from "@/lib/portfolio";

const KEYS = {
  nickname: "stock-sim-nickname",
  portfolio: "stock-sim-portfolio",
  rankings: "stock-sim-rankings",
} as const;

export type SavedPortfolio = {
  cash: number;
  holdings: Holdings;
};

export type RankingEntry = {
  nickname: string;
  returnRate: number;
  totalAssets: number;
  updatedAt: string;
};

export function loadNickname(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(KEYS.nickname) ?? "";
}

export function saveNickname(nickname: string) {
  localStorage.setItem(KEYS.nickname, nickname);
}

export function loadPortfolio(): SavedPortfolio | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEYS.portfolio);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SavedPortfolio;
  } catch {
    return null;
  }
}

export function savePortfolio(portfolio: SavedPortfolio) {
  localStorage.setItem(KEYS.portfolio, JSON.stringify(portfolio));
}

export function loadRankings(): RankingEntry[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEYS.rankings);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as RankingEntry[];
  } catch {
    return [];
  }
}

export function upsertRanking(entry: RankingEntry): RankingEntry[] {
  const list = loadRankings().filter((r) => r.nickname !== entry.nickname);
  list.push(entry);
  list.sort((a, b) => b.returnRate - a.returnRate);
  localStorage.setItem(KEYS.rankings, JSON.stringify(list));
  return list;
}

export function clearPortfolio() {
  localStorage.removeItem(KEYS.portfolio);
}
