import { serve } from "@hono/node-server";
import { buildApiApp } from "./app";

const port = Number(process.env.PORT ?? 4000);
const app = buildApiApp();

serve(
  {
    fetch: app.fetch,
    port
  },
  (info) => {
    console.log(`API listening on http://localhost:${info.port}`);
  }
);
