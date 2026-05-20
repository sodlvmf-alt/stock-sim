import { INITIAL_CASH, STOCKS } from "@/lib/stocks";

export type Holding = {
  quantity: number;
  avgPrice: number;
};

export type Holdings = Record<string, Holding>;

export function calcStockValue(holdings: Holdings): number {
  return STOCKS.reduce((sum, stock) => {
    const holding = holdings[stock.code];
    if (!holding || holding.quantity <= 0) return sum;
    return sum + stock.price * holding.quantity;
  }, 0);
}

export function calcReturnRate(totalAssets: number): number {
  return ((totalAssets - INITIAL_CASH) / INITIAL_CASH) * 100;
}

export function buyOneShare(
  cash: number,
  holdings: Holdings,
  code: string,
  price: number,
): { cash: number; holdings: Holdings; error?: string } {
  if (cash < price) {
    return { cash, holdings, error: "현금이 부족합니다." };
  }

  const current = holdings[code];
  const quantity = (current?.quantity ?? 0) + 1;
  const totalCost = (current?.avgPrice ?? 0) * (current?.quantity ?? 0) + price;
  const avgPrice = Math.round(totalCost / quantity);

  return {
    cash: cash - price,
    holdings: {
      ...holdings,
      [code]: { quantity, avgPrice },
    },
  };
}

export function sellOneShare(
  cash: number,
  holdings: Holdings,
  code: string,
  price: number,
): { cash: number; holdings: Holdings; error?: string } {
  const current = holdings[code];
  if (!current || current.quantity <= 0) {
    return { cash, holdings, error: "보유 주식이 없습니다." };
  }

  const quantity = current.quantity - 1;
  const nextHoldings = { ...holdings };

  if (quantity === 0) {
    delete nextHoldings[code];
  } else {
    nextHoldings[code] = { quantity, avgPrice: current.avgPrice };
  }

  return {
    cash: cash + price,
    holdings: nextHoldings,
  };
}
