import { data } from "react-router";
import type { Route } from "./+types/api.ais-vessels";

export async function loader({ context }: Route.LoaderArgs) {
  try {
    const id = context.cloudflare.env.AIS_TRACKER.idFromName("global");
    const stub = context.cloudflare.env.AIS_TRACKER.get(id);
    const response = await stub.fetch(new Request("https://do/vessels"));
    const json = await response.json();
    return data(json, {
      headers: { "Cache-Control": "no-cache" },
    });
  } catch (e: any) {
    return data(
      { error: e.message ?? "Failed to fetch vessel data", vessels: [], status: "error", vesselCount: 0, msgCount: 0 },
      { status: 500 }
    );
  }
}
