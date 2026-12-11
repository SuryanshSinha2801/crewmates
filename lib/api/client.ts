"use client";

import { createClient } from "@/lib/supabase/client";
import { fail, fromPg, ok } from "./errors";
import { validateMessage } from "./validation";
import type { ActionResult, Message } from "./types";

// Browser-only helpers: Google sign-in and real-time chat.
// Import these only in Client Components ("use client").

let client: ReturnType<typeof createClient> | null = null;
const supabase = () => (client ??= createClient());

/**
 * Starts Google sign-in. The browser leaves the page for Google and comes back to /auth/callback,
 * which then sends the student to the feed (or to the profile form on first sign-in).
 * Only @vitstudent.ac.in accounts are accepted; others land on /login?error=not_vit.
 */
export async function signInWithGoogle(): Promise<void> {
  await supabase().auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: { hd: "vitstudent.ac.in", prompt: "select_account" },
    },
  });
}

/** Sends a chat message to a project the signed-in student is a member of. Returns the saved message. */
export async function sendMessage(projectId: string, body: string): Promise<ActionResult<Message>> {
  const { value, error: invalid } = validateMessage(body);
  if (invalid) return { ok: false, error: invalid };

  const {
    data: { user },
  } = await supabase().auth.getUser();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { data, error } = await supabase()
    .from("messages")
    .insert({ project_id: projectId, sender_id: user.id, body: value })
    .select()
    .single<Message>();
  if (error || !data) {
    if (error?.code === "42501") return fail("FORBIDDEN", "Only team members can send messages here.");
    return fromPg(error);
  }
  return ok(data);
}

/**
 * Calls onMessage for every new message in a project's chat, as it arrives.
 * Includes the viewer's own messages, so de-duplicate by message id.
 * Returns a function that stops listening; call it when the chat unmounts.
 */
export function subscribeToMessages(projectId: string, onMessage: (message: Message) => void): () => void {
  const channel = supabase()
    .channel(`project-chat-${projectId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `project_id=eq.${projectId}` },
      (payload) => onMessage(payload.new as Message),
    )
    .subscribe();
  return () => {
    supabase().removeChannel(channel);
  };
}
