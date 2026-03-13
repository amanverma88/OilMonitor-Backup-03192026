import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("api/prices", "routes/api.prices.ts"),
  route("api/aisstream-key", "routes/api.aisstream-key.ts"),
  route("api/ais-vessels", "routes/api.ais-vessels.ts"),
] satisfies RouteConfig;
