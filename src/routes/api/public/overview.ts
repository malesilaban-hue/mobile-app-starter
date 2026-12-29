import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import {
  ACTIVITY_COLUMNS,
  APPLICATION_COLUMNS,
  Activity,
  Application,
  VENTURE_COLUMNS,
  Venture,
  toActivity,
  toApplication,
  toVenture,
} from "@/lib/api-schemas/portfolio";

const Counts = z.object({
  ventures: z.number().int(),
  applications: z.number().int(),
  health: z.object({
    unknown: z.number().int(),
    healthy: z.number().int(),
    warning: z.number().int(),
    critical: z.number().int(),
    maintenance: z.number().int(),
  }),
  connection: z.object({
    notConfigured: z.number().int(),
    pending: z.number().int(),
    connected: z.number().int(),
    degraded: z.number().int(),
  }),
});

export const Route = createFileRoute("/api/public/overview")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getOverview",
        summary: "Group overview: counts over the whole portfolio, the first applications and ventures, recent activity.",
        output: z.object({
          counts: Counts,
          applications: z.array(Application),
          ventures: z.array(Venture),
          recentActivity: z.array(Activity),
        }),
        handler: async ({ supabase }) => {
          const [counts, applications, ventures, activity] = await Promise.all([
            supabase.from("portfolio_overview").select("*").maybeSingle(),
            supabase.from("applications").select(APPLICATION_COLUMNS).order("name").order("id").limit(12),
            supabase.from("ventures").select(VENTURE_COLUMNS).order("name").order("id").limit(12),
            supabase
              .from("portfolio_activity")
              .select(ACTIVITY_COLUMNS)
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(4),
          ]);
          if (counts.error) throw counts.error;
          if (applications.error) throw applications.error;
          if (ventures.error) throw ventures.error;
          if (activity.error) throw activity.error;
          const c = counts.data;
          return {
            counts: {
              ventures: c?.venture_count ?? 0,
              applications: c?.application_count ?? 0,
              health: {
                unknown: c?.health_unknown ?? 0,
                healthy: c?.health_healthy ?? 0,
                warning: c?.health_warning ?? 0,
                critical: c?.health_critical ?? 0,
                maintenance: c?.health_maintenance ?? 0,
              },
              connection: {
                notConfigured: c?.connection_not_configured ?? 0,
                pending: c?.connection_pending ?? 0,
                connected: c?.connection_connected ?? 0,
                degraded: c?.connection_degraded ?? 0,
              },
            },
            applications: applications.data.map(toApplication),
            ventures: ventures.data.map(toVenture),
            recentActivity: activity.data.map(toActivity),
          };
        },
      }),
    ),
  },
});
