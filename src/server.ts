import { Hono } from "hono";
import { logger } from "hono/logger";
import { prettyJSON } from "hono/pretty-json";
import { cors } from "hono/cors";
import { consentRoutes } from "./routes/consent.js";
import { config } from "./config/index.js";
import { serve } from "@hono/node-server";

const app = new Hono();

app.use("*", cors());
app.use("*", logger());
app.use("*", prettyJSON());

app.get("/health", (c) => c.json({ ok: true }));
app.route("/consent", consentRoutes);

export default app;

if (process.env.NODE_ENV !== "test") {
  serve({ fetch: app.fetch, port: config.port });
  // eslint-disable-next-line no-console
  console.log(`Consent Service listening on :${config.port}`);
}
