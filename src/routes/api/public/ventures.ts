import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { VENTURE_COLUMNS, Venture, toVenture } from "@/lib/api-schemas/portfolio";

export const Route = createFileRoute("/api/public/ventures")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listVentures",
        output: z.object({ ventures: z.array(Venture) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("ventures")
            .select(VENTURE_COLUMNS)
            .order("name")
            .order("id")
            .limit(200);
          if (error) throw error;
          return { ventures: data.map(toVenture) };
        },
      }),
      apiPost({
        name: "createVenture",
        input: z.object({
          name: z.string().trim().min(1).max(120),
          sector: z.string().trim().min(1).max(80).optional(),
        }),
        output: Venture,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("ventures")
            .insert({ name: input.name, sector: input.sector ?? "General", created_by: userId })
            .select(VENTURE_COLUMNS)
            .single();
          if (error) throw error;
          return toVenture(data);
        },
      }),
    ),
  },
});
