import { data } from "react-router";
import type { Route } from "./+types/api.aisstream-key";

export async function loader({ context }: Route.LoaderArgs) {
  const key = context.cloudflare.env.AISSTREAM_API_KEY;
  if (!key) {
    return data({ error: "AISSTREAM_API_KEY not configured" }, { status: 500 });
  }
  return data(
    { key },
    { headers: { "Cache-Control": "private, max-age=3600" } }
  );
}
