import type { MandiPrice } from "@/lib/types";

export interface MarketComparisonRow {
  market_name: string;
  state: string;
  crop_name: string;
  min_price_inr: number;
  max_price_inr: number;
  modal_price_inr: number;
  transport_cost_per_quintal: number;
  net_selling_price_per_quintal: number;
  total_net_revenue_inr: number;
  is_best: boolean;
}

export function compareMandiMarkets(
  prices: MandiPrice[],
  cropName: string,
  quantityQuintals: number,
  transportCostByMarket: Record<string, number>,
  defaultTransportCost = 120
): MarketComparisonRow[] {
  const filtered = prices.filter(
    (p) => p.crop_name.toLowerCase() === cropName.toLowerCase()
  );

  if (filtered.length === 0) return [];

  const rows = filtered.map((p) => {
    const transport =
      transportCostByMarket[p.market_name] ?? defaultTransportCost;
    const netPrice = Math.max(0, p.modal_price_inr - transport);
    return {
      market_name: p.market_name,
      state: p.state,
      crop_name: p.crop_name,
      min_price_inr: p.min_price_inr,
      max_price_inr: p.max_price_inr,
      modal_price_inr: p.modal_price_inr,
      transport_cost_per_quintal: transport,
      net_selling_price_per_quintal: netPrice,
      total_net_revenue_inr: Math.round(netPrice * quantityQuintals),
      is_best: false,
    };
  });

  rows.sort((a, b) => b.net_selling_price_per_quintal - a.net_selling_price_per_quintal);
  if (rows.length > 0) {
    rows[0].is_best = true;
  }

  return rows;
}
