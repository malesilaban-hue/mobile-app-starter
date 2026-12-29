import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { APPLICATION_COLUMNS, Application, toApplication } from "@/lib/api-schemas/portfolio";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/api/public/applications/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getApplication",
        input: z.object({ id: z.string() }),
        output: Application,
        handler: async ({ input, supabase }) => {
          if (!UUID.test(input.id)) throw apiError(404, "Application not found");
          const { data, error } = await supabase
            .from("applications")
            .select(APPLICATION_COLUMNS)
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Application not found");
          return toApplication(data);
        },
      }),
    ),
  },
});
