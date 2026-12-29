import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { ACTIVITY_COLUMNS, Activity, toActivity } from "@/lib/api-schemas/portfolio";

const PAGE = 30;
// `createdAt` is the row's exact database timestamp, kept as text so no precision is lost between pages.
const Cursor = z.object({ createdAt: z.string().regex(/^[0-9T:.+\- ]{10,40}$/), id: z.uuid() });

export const Route = createFileRoute("/api/public/activity")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listActivity",
        summary: "Portfolio changes, newest first. Pass the returned `next` as `after` for the following page.",
        input: z.object({ after: Cursor.optional() }),
        output: z.object({ activity: z.array(Activity), next: Cursor.nullable() }),
        handler: async ({ input, supabase }) => {
          let query = supabase
            .from("portfolio_activity")
            .select(ACTIVITY_COLUMNS)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(PAGE);
          if (input.after) {
            const { createdAt, id } = input.after;
            query = query.or(`created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt.${id})`);
          }
          const { data, error } = await query;
          if (error) throw error;
          const last = data[data.length - 1];
          return {
            activity: data.map(toActivity),
            next: data.length === PAGE && last ? { createdAt: last.created_at, id: last.id } : null,
          };
        },
      }),
    ),
  },
});
