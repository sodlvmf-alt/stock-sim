/** 과거 시뮬레이션용 일별 종가 (USD). 실제 API 연동 전 MVP 샘플 데이터 */
export type HistoricalSymbol = {
  symbol: string;
  name: string;
  currency: "USD";
  prices: Record<string, number>;
};

export const HISTORICAL_SYMBOLS: HistoricalSymbol[] = [
  {
    symbol: "TSLL",
    name: "Direxion TSLA Bull 2X",
    currency: "USD",
    prices: {
      "2024-05-01": 13.42,
      "2024-05-02": 13.08,
      "2024-05-03": 12.76,
      "2024-05-04": 13.21,
      "2024-05-05": 13.89,
      "2024-05-06": 14.15,
      "2024-05-07": 13.95,
    },
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    currency: "USD",
    prices: {
      "2024-05-01": 182.5,
      "2024-05-02": 180.1,
      "2024-05-03": 177.4,
      "2024-05-04": 181.2,
      "2024-05-05": 184.9,
      "2024-05-06": 186.3,
      "2024-05-07": 185.0,
    },
  },
  {
    symbol: "NVDA",
    name: "NVIDIA",
    currency: "USD",
    prices: {
      "2024-05-01": 852.0,
      "2024-05-02": 861.5,
      "2024-05-03": 848.2,
      "2024-05-04": 870.1,
      "2024-05-05": 888.4,
      "2024-05-06": 895.0,
      "2024-05-07": 901.2,
    },
  },
];

export function getSymbol(symbol: string): HistoricalSymbol | undefined {
  return HISTORICAL_SYMBOLS.find(
    (s) => s.symbol.toUpperCase() === symbol.toUpperCase(),
  );
}

export function getPriceOnDate(symbol: HistoricalSymbol, date: string): number | null {
  return symbol.prices[date] ?? null;
}

export function getAvailableDates(symbol: HistoricalSymbol): string[] {
  return Object.keys(symbol.prices).sort();
}

export function getChartDataInRange(
  symbol: HistoricalSymbol,
  buyDate: string,
  endDate: string,
): { date: string; price: number }[] {
  const dates = getAvailableDates(symbol).filter(
    (d) => d >= buyDate && d <= endDate,
  );
  return dates.map((date) => ({
    date,
    price: symbol.prices[date],
  }));
}

export type HistoricalSimResult = {
  symbol: string;
  name: string;
  quantity: number;
  buyDate: string;
  endDate: string;
  buyPrice: number;
  endPrice: number;
  cost: number;
  endValue: number;
  profit: number;
  returnRate: number;
  holdingDays: number;
};

export function runHistoricalSimulation(params: {
  symbol: string;
  buyDate: string;
  endDate: string;
  quantity: number;
}): { result?: HistoricalSimResult; error?: string } {
  const { symbol, buyDate, endDate, quantity } = params;

  if (quantity <= 0) {
    return { error: "수량은 1주 이상이어야 합니다." };
  }

  const stock = getSymbol(symbol);
  if (!stock) {
    return {
      error: `지원하지 않는 종목입니다. (${HISTORICAL_SYMBOLS.map((s) => s.symbol).join(", ")})`,
    };
  }

  const buyPrice = getPriceOnDate(stock, buyDate);
  const endPrice = getPriceOnDate(stock, endDate);

  if (buyPrice == null) {
    return { error: `${buyDate} 날짜의 가격 데이터가 없습니다.` };
  }
  if (endPrice == null) {
    return { error: `${endDate} 날짜의 가격 데이터가 없습니다.` };
  }
  if (buyDate > endDate) {
    return { error: "매수일은 종료일보다 이전이어야 합니다." };
  }

  const cost = buyPrice * quantity;
  const endValue = endPrice * quantity;
  const profit = endValue - cost;
  const returnRate = (profit / cost) * 100;

  const buyMs = new Date(buyDate).getTime();
  const endMs = new Date(endDate).getTime();
  const holdingDays = Math.max(
    1,
    Math.round((endMs - buyMs) / (1000 * 60 * 60 * 24)),
  );

  return {
    result: {
      symbol: stock.symbol,
      name: stock.name,
      quantity,
      buyDate,
      endDate,
      buyPrice,
      endPrice,
      cost,
      endValue,
      profit,
      returnRate,
      holdingDays,
    },
  };
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}
