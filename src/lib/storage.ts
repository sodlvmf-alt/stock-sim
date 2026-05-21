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
  if (!nickname.trim()) {
    localStorage.removeItem(KEYS.nickname);
    return;
  }
  localStorage.setItem(KEYS.nickname, nickname.trim());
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

export function clearRankings(): RankingEntry[] {
  if (typeof window === "undefined") return [];
  localStorage.removeItem(KEYS.rankings);
  return [];
}

/** 입력 중 생긴 잘못된 랭킹(글자마다 저장된 항목) 정리 */
export function prunePartialRankings(savedNickname: string): RankingEntry[] {
  const list = cleanupPrefixRankings();
  const trimmed = savedNickname.trim();
  if (!trimmed) return list;

  const pruned = list.filter(
    (r) => !(trimmed.startsWith(r.nickname) && r.nickname !== trimmed),
  );
  localStorage.setItem(KEYS.rankings, JSON.stringify(pruned));
  return pruned;
}

/** 더 긴 닉네임이 있으면 그 접두사(타이핑 중간값) 항목 제거 */
export function cleanupPrefixRankings(): RankingEntry[] {
  const list = loadRankings();
  const cleaned = list.filter(
    (r) =>
      !list.some(
        (other) =>
          other.nickname !== r.nickname &&
          other.nickname.startsWith(r.nickname),
      ),
  );
  if (cleaned.length !== list.length) {
    localStorage.setItem(KEYS.rankings, JSON.stringify(cleaned));
  }
  return cleaned;
}
