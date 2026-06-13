import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  email: z.string().email(),
  secret: z.string().min(1),
});

export const Route = createFileRoute("/api/public/seed-admin")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const SEED_SECRET = process.env.SEED_SECRET;
        if (!SEED_SECRET) {
          return new Response(
            JSON.stringify({ error: "SEED_SECRET not configured" }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "Invalid JSON" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const parsed = Body.safeParse(payload);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({ error: "Invalid input", issues: parsed.error.issues }),
            { status: 400, headers: { "Content-Type": "application/json" } },
          );
        }

        if (parsed.data.secret !== SEED_SECRET) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }

        const { supabaseAdmin } = await import(
          "@/integrations/supabase/client.server"
        );

        // Find user by email via Auth Admin listUsers (paginated search)
        const targetEmail = parsed.data.email.toLowerCase();
        let userId: string | null = null;
        let page = 1;
        const perPage = 200;
        while (!userId) {
          const { data, error } = await supabaseAdmin.auth.admin.listUsers({
            page,
            perPage,
          });
          if (error) {
            return new Response(
              JSON.stringify({ error: error.message }),
              { status: 500, headers: { "Content-Type": "application/json" } },
            );
          }
          const match = data.users.find(
            (u) => (u.email ?? "").toLowerCase() === targetEmail,
          );
          if (match) {
            userId = match.id;
            break;
          }
          if (data.users.length < perPage) break;
          page += 1;
          if (page > 50) break; // safety
        }

        if (!userId) {
          return new Response(
            JSON.stringify({
              error: "User not found. Sign up at /auth first, then retry.",
            }),
            { status: 404, headers: { "Content-Type": "application/json" } },
          );
        }

        const { error: upsertError } = await supabaseAdmin
          .from("user_roles")
          .upsert(
            { user_id: userId, role: "admin" },
            { onConflict: "user_id,role" },
          );

        if (upsertError) {
          return new Response(
            JSON.stringify({ error: upsertError.message }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }

        return new Response(
          JSON.stringify({ ok: true, user_id: userId, email: targetEmail }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  },
});
