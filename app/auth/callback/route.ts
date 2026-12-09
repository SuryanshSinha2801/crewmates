import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { publicOrigin } from "@/lib/public-origin";

// Google sends the student back here after sign-in.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = publicOrigin(request);
  const code = searchParams.get("code");
  const login = (error: string) => NextResponse.redirect(`${origin}/login?error=${error}`);

  // The database trigger rejected the sign-up (non-VIT email).
  if (searchParams.get("error")) {
    const description = searchParams.get("error_description") ?? "";
    return login(/database error|vit/i.test(description) ? "not_vit" : "auth");
  }
  if (!code) return login("auth");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return login("auth");

  // Second check, in case an account slipped past the trigger.
  const { data: allowed } = await supabase.rpc("is_allowed_email", {
    email: data.user.email ?? "",
  });
  if (!allowed) {
    await supabase.auth.signOut();
    return login("not_vit");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarded")
    .eq("id", data.user.id)
    .single();

  return NextResponse.redirect(`${origin}${profile?.onboarded ? "/" : "/profile/edit?welcome=1"}`);
}
