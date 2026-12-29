import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAppLinks",
        summary: "Web addresses the sign-in emails return to.",
        public: true,
        output: z.object({ emailConfirmedUrl: z.string(), resetPasswordUrl: z.string() }),
        handler: async ({ request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin).replace(/\/+$/, "");
          return { emailConfirmedUrl: `${site}/email-confirmed`, resetPasswordUrl: `${site}/reset-password` };
        },
      }),
    ),
  },
});
