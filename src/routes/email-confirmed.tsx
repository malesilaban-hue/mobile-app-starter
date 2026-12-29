import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/email-confirmed")({
  head: () => ({ meta: [{ title: "Email confirmed · PANDA ONE" }, { name: "robots", content: "noindex" }] }),
  component: EmailConfirmed,
});

function EmailConfirmed() {
  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-foreground text-2xl font-semibold">Your email is confirmed</h1>
        <p className="text-muted-foreground mt-3 text-sm">
          Go back to the PANDA ONE app on your phone and sign in with your email and password.
        </p>
      </div>
    </main>
  );
}
