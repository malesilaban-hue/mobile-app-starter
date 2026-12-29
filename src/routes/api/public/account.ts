import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAccount",
        summary: "Whether the signed-in account is the PANDA ONE owner.",
        output: z.object({ isOwner: z.boolean() }),
        handler: async ({ supabase }) => {
          // Row-level security returns the owner row only to the account whose verified email matches it.
          const { data, error } = await supabase.from("owner_access").select("id").limit(1);
          if (error) throw error;
          return { isOwner: data.length > 0 };
        },
      }),
      apiDelete({
        name: "deleteAccount",
        summary: "Deletes the caller's sign-in account; for the owner, also the portfolio records.",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ supabase }) => {
          const { error } = await supabase.rpc("delete_own_panda_one_account");
          if (error) throw error;
          return { deleted: true };
        },
      }),
    ),
  },
});
