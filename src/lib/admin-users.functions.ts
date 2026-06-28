import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const EmailSchema = z.object({ email: z.string().email() });

export const inviteAdminByEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => EmailSchema.parse(data))
  .handler(async ({ data, context }) => {
    // Verify caller is admin
    const { data: callerRole } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!callerRole) throw new Error("אין הרשאת ניהול");

    const email = data.email.trim().toLowerCase();

    // Try to find existing user by email (paginate up to a few pages)
    let userId: string | null = null;
    for (let page = 1; page <= 10 && !userId; page++) {
      const { data: list, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw new Error(error.message);
      const found = list.users.find((u) => (u.email ?? "").toLowerCase() === email);
      if (found) userId = found.id;
      if (list.users.length < 200) break;
    }

    let invited = false;
    if (!userId) {
      const { data: inv, error: invErr } = await supabaseAdmin.auth.admin.inviteUserByEmail(email);
      if (invErr) throw new Error(invErr.message);
      userId = inv.user?.id ?? null;
      invited = true;
      if (!userId) throw new Error("נכשלה יצירת המשתמש");
    }

    const { error: roleErr } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: "admin" });
    if (roleErr && !roleErr.message.includes("duplicate")) throw new Error(roleErr.message);

    // Ensure profile exists
    await supabaseAdmin.from("profiles").upsert({ id: userId, email }, { onConflict: "id" });

    return { ok: true, invited, userId };
  });
