export type Stock = {
  code: string;
  name: string;
  price: number;
  changePercent: number;
};

/** MVP용 종목 10개 (가격은 예시, 하루 1회 갱신 가정) */
export const STOCKS: Stock[] = [
  { code: "005930", name: "삼성전자", price: 72_800, changePercent: 1.2 },
  { code: "000660", name: "SK하이닉스", price: 198_500, changePercent: -0.8 },
  { code: "035420", name: "NAVER", price: 215_000, changePercent: 0.5 },
  { code: "035720", name: "카카오", price: 48_200, changePercent: -1.1 },
  { code: "051910", name: "LG화학", price: 385_000, changePercent: 2.3 },
  { code: "006400", name: "삼성SDI", price: 412_000, changePercent: 0.9 },
  { code: "005380", name: "현대차", price: 248_500, changePercent: -0.3 },
  { code: "000270", name: "기아", price: 102_300, changePercent: 1.5 },
  { code: "068270", name: "셀트리온", price: 178_900, changePercent: -0.6 },
  { code: "105560", name: "KB금융", price: 78_400, changePercent: 0.2 },
];

export const INITIAL_CASH = 10_000_000;

export function formatKRW(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}
