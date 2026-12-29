import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password · PANDA ONE" }, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});

type Stage = "checking" | "ready" | "invalid" | "done";

function ResetPassword() {
  const [stage, setStage] = useState<Stage>("checking");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (isRecovery && session)) setStage("ready");
    });
    supabase.auth.getSession().then(({ data: current }) => {
      setStage((now) => (now !== "checking" ? now : current.session && isRecovery ? "ready" : "invalid"));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setSaving(true);
    setError(null);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (failure) {
      setError("The password could not be saved. Open the link from your email again and retry.");
      return;
    }
    await supabase.auth.signOut();
    setStage("done");
  }

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-foreground text-2xl font-semibold">Set a new password</h1>
        {stage === "checking" && <p className="text-muted-foreground mt-3 text-sm">Checking your link…</p>}
        {stage === "invalid" && (
          <p className="text-muted-foreground mt-3 text-sm">
            This link has expired or was already used. Ask for a new one from the sign-in screen of the PANDA ONE app.
          </p>
        )}
        {stage === "done" && (
          <p className="text-muted-foreground mt-3 text-sm">
            Your password is saved. Go back to the PANDA ONE app and sign in with it.
          </p>
        )}
        {stage === "ready" && (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {error && (
                <p role="alert" className="text-destructive text-sm">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? "Saving…" : "Save password"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
