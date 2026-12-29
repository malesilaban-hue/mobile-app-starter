import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { APPLICATION_COLUMNS, Application, toApplication } from "@/lib/api-schemas/portfolio";

export const Route = createFileRoute("/api/public/applications")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listApplications",
        output: z.object({ applications: z.array(Application) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("applications")
            .select(APPLICATION_COLUMNS)
            .order("name")
            .order("id")
            .limit(500);
          if (error) throw error;
          return { applications: data.map(toApplication) };
        },
      }),
      apiPost({
        name: "createApplication",
        summary: "Registers an application. Its health and connection start as unknown and not configured.",
        input: z.object({
          name: z.string().trim().min(1).max(120),
          category: z.string().trim().min(1).max(80).optional(),
          summary: z.string().trim().max(500).optional(),
          ventureId: z.uuid().nullable().optional(),
        }),
        output: Application,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("applications")
            .insert({
              name: input.name,
              category: input.category ?? "Other",
              summary: input.summary ?? "",
              venture_id: input.ventureId ?? null,
              created_by: userId,
            })
            .select(APPLICATION_COLUMNS)
            .single();
          if (error) throw error;
          return toApplication(data);
        },
      }),
    ),
  },
});
