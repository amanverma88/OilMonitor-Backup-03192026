import type { Route } from "./+types/api.prices";
import { data } from "react-router";

interface PriceData {
  symbol: string;
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  unit: string;
  sparkline: number[];
}

const SYMBOLS = [
  { yahoo: "CL=F", ticker: "CL", name: "WTI Crude", unit: "$/bbl" },
  { yahoo: "BZ=F", ticker: "CO", name: "Brent Crude", unit: "$/bbl" },
  { yahoo: "RB=F", ticker: "RB", name: "RBOB Gasoline", unit: "$/gal" },
  { yahoo: "HO=F", ticker: "HO", name: "Heating Oil", unit: "$/gal" },
  { yahoo: "DX-Y.NYB", ticker: "DXY", name: "US Dollar Index", unit: "" },
  { yahoo: "^TNX", ticker: "TNX", name: "US 10Y Yield", unit: "%" },
];

async function fetchChartData(sym: typeof SYMBOLS[number]): Promise<{ data: PriceData | null; debug: string }> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym.yahoo)}?range=5d&interval=1h&includePrePost=false`;
    const resp = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "*/*",
      },
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => "");
      return { data: null, debug: `${sym.yahoo}: HTTP ${resp.status} - ${text.slice(0, 200)}` };
    }

    const json = await resp.json() as any;
    const result = json?.chart?.result?.[0];
    if (!result) {
      return { data: null, debug: `${sym.yahoo}: no chart result - keys: ${JSON.stringify(Object.keys(json || {}))}` };
    }

    const meta = result.meta;
    const closes: number[] = (result.indicators?.quote?.[0]?.close ?? []).filter((v: any) => v != null);
    const price = meta?.regularMarketPrice ?? closes[closes.length - 1] ?? 0;
    const prevClose = meta?.previousClose ?? meta?.chartPreviousClose ?? closes[0] ?? price;
    const change = price - prevClose;
    const changePct = prevClose > 0 ? (change / prevClose) * 100 : 0;

    return {
      data: {
        symbol: sym.yahoo,
        ticker: sym.ticker,
        name: sym.name,
        unit: sym.unit,
        price,
        change,
        changePct,
        sparkline: closes.slice(-30),
      },
      debug: `${sym.yahoo}: OK price=${price}`,
    };
  } catch (err: any) {
    return { data: null, debug: `${sym.yahoo}: ${err.message ?? err}` };
  }
}

export async function loader({}: Route.LoaderArgs) {
  const results = await Promise.all(SYMBOLS.map(fetchChartData));
  const prices = results
    .map((r) => r.data)
    .filter((r): r is PriceData => r !== null && r.price > 0);
  const debugInfo = results.map((r) => r.debug);

  return data(
    {
      prices,
      timestamp: new Date().toISOString(),
      error: prices.length === 0 ? "All price fetches failed" : null,
      debug: debugInfo,
    },
    {
      headers: {
        "Cache-Control": prices.length > 0 ? "public, max-age=30, s-maxage=30" : "no-cache",
        "Content-Type": "application/json",
      },
    }
  );
}
