export type Stock = {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  /** 최근 7일 종가 (차트용, 예시 데이터) */
  history7d: { date: string; price: number }[];
};

/** MVP용 종목 10개 (가격은 예시, 하루 1회 갱신 가정) */
export const STOCKS: Stock[] = [
  {
    code: "005930",
    name: "삼성전자",
    price: 72_800,
    changePercent: 1.2,
    history7d: [
      { date: "05-14", price: 71_200 },
      { date: "05-15", price: 71_800 },
      { date: "05-16", price: 72_100 },
      { date: "05-17", price: 71_500 },
      { date: "05-18", price: 72_400 },
      { date: "05-19", price: 72_600 },
      { date: "05-20", price: 72_800 },
    ],
  },
  {
    code: "000660",
    name: "SK하이닉스",
    price: 198_500,
    changePercent: -0.8,
    history7d: [
      { date: "05-14", price: 201_000 },
      { date: "05-15", price: 200_200 },
      { date: "05-16", price: 199_800 },
      { date: "05-17", price: 199_000 },
      { date: "05-18", price: 198_200 },
      { date: "05-19", price: 198_800 },
      { date: "05-20", price: 198_500 },
    ],
  },
  {
    code: "035420",
    name: "NAVER",
    price: 215_000,
    changePercent: 0.5,
    history7d: [
      { date: "05-14", price: 212_000 },
      { date: "05-15", price: 213_500 },
      { date: "05-16", price: 214_000 },
      { date: "05-17", price: 213_000 },
      { date: "05-18", price: 214_500 },
      { date: "05-19", price: 214_800 },
      { date: "05-20", price: 215_000 },
    ],
  },
  {
    code: "035720",
    name: "카카오",
    price: 48_200,
    changePercent: -1.1,
    history7d: [
      { date: "05-14", price: 49_500 },
      { date: "05-15", price: 49_000 },
      { date: "05-16", price: 48_800 },
      { date: "05-17", price: 48_500 },
      { date: "05-18", price: 48_300 },
      { date: "05-19", price: 48_400 },
      { date: "05-20", price: 48_200 },
    ],
  },
  {
    code: "051910",
    name: "LG화학",
    price: 385_000,
    changePercent: 2.3,
    history7d: [
      { date: "05-14", price: 375_000 },
      { date: "05-15", price: 378_000 },
      { date: "05-16", price: 380_000 },
      { date: "05-17", price: 382_000 },
      { date: "05-18", price: 383_500 },
      { date: "05-19", price: 384_000 },
      { date: "05-20", price: 385_000 },
    ],
  },
  {
    code: "006400",
    name: "삼성SDI",
    price: 412_000,
    changePercent: 0.9,
    history7d: [
      { date: "05-14", price: 405_000 },
      { date: "05-15", price: 407_000 },
      { date: "05-16", price: 408_500 },
      { date: "05-17", price: 409_000 },
      { date: "05-18", price: 410_500 },
      { date: "05-19", price: 411_200 },
      { date: "05-20", price: 412_000 },
    ],
  },
  {
    code: "005380",
    name: "현대차",
    price: 248_500,
    changePercent: -0.3,
    history7d: [
      { date: "05-14", price: 250_000 },
      { date: "05-15", price: 249_500 },
      { date: "05-16", price: 249_000 },
      { date: "05-17", price: 248_800 },
      { date: "05-18", price: 248_600 },
      { date: "05-19", price: 248_700 },
      { date: "05-20", price: 248_500 },
    ],
  },
  {
    code: "000270",
    name: "기아",
    price: 102_300,
    changePercent: 1.5,
    history7d: [
      { date: "05-14", price: 100_500 },
      { date: "05-15", price: 101_000 },
      { date: "05-16", price: 101_400 },
      { date: "05-17", price: 101_800 },
      { date: "05-18", price: 102_000 },
      { date: "05-19", price: 102_100 },
      { date: "05-20", price: 102_300 },
    ],
  },
  {
    code: "068270",
    name: "셀트리온",
    price: 178_900,
    changePercent: -0.6,
    history7d: [
      { date: "05-14", price: 180_500 },
      { date: "05-15", price: 180_000 },
      { date: "05-16", price: 179_500 },
      { date: "05-17", price: 179_200 },
      { date: "05-18", price: 179_000 },
      { date: "05-19", price: 179_100 },
      { date: "05-20", price: 178_900 },
    ],
  },
  {
    code: "105560",
    name: "KB금융",
    price: 78_400,
    changePercent: 0.2,
    history7d: [
      { date: "05-14", price: 77_800 },
      { date: "05-15", price: 78_000 },
      { date: "05-16", price: 78_100 },
      { date: "05-17", price: 78_200 },
      { date: "05-18", price: 78_300 },
      { date: "05-19", price: 78_350 },
      { date: "05-20", price: 78_400 },
    ],
  },
];

export const INITIAL_CASH = 10_000_000;

export function formatKRW(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}
