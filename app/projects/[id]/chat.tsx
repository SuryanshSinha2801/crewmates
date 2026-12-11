"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sendMessage, subscribeToMessages } from "@/lib/api/client";
import { LIMITS, type Message } from "@/lib/api";
import { IconAlert, IconSend } from "@/components/icons";

function timeLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return d.toLocaleString(
    "en-IN",
    today ? { hour: "numeric", minute: "2-digit" } : { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" },
  );
}

export function Chat({
  projectId,
  currentUserId,
  initialMessages,
  names,
  tall = false,
}: {
  tall?: boolean;
  projectId: string;
  currentUserId: string;
  initialMessages: Message[];
  names: Record<string, string>;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Add a message once (own messages also arrive through the subscription).
  function addMessage(m: Message) {
    setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
  }

  useEffect(() => subscribeToMessages(projectId, addMessage), [projectId]);

  // Scroll the message list (not the page) to the newest message.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    const result = await sendMessage(projectId, body);
    setSending(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setDraft("");
    addMessage(result.data);
  }

  return (
    <div className={`flex flex-col ${tall ? "h-[calc(100svh-12rem)] md:h-[calc(100svh-9rem)]" : "h-[min(70svh,34rem)]"}`}>
      <div
        ref={listRef}
        className="-mx-2 flex-1 space-y-2 overflow-y-auto overscroll-contain px-2 pb-2"
        aria-live="polite"
        aria-label="Team messages"
      >
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 flex gap-1.5" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-oxblood" /><span className="h-2.5 w-2.5 rounded-full bg-wine" /><span className="h-2.5 w-2.5 rounded-full bg-rose" /></div>
            <p className="text-lg font-semibold text-charcoal">No messages yet.</p>
            <p className="text-sm text-muted">Say hi to your team!</p>
          </div>
        )}
        {messages.map((m, i) => {
          const mine = m.sender_id === currentUserId;
          const prev = messages[i - 1];
          const grouped = prev && prev.sender_id === m.sender_id;
          return (
            <div key={m.id} className={`enter flex ${mine ? "justify-end" : "justify-start"} ${grouped ? "" : "pt-2"}`} style={{ animationDuration: ".35s" }}>
              <div
                className={`max-w-[82%] rounded-[20px] px-3.5 py-2 text-[15px] leading-snug shadow-sm ${
                  mine ? "rounded-br-md bg-oxblood text-ivory" : "rounded-bl-md border border-line bg-paper text-charcoal"
                }`}
              >
                {!mine && !grouped && (
                  <p className="mb-0.5 text-xs font-semibold text-wine">
                    {names[m.sender_id] ? (
                      <Link
                        href={`/profile/${m.sender_id}`}
                        className="rounded-sm underline-offset-2 hover:underline focus-visible:underline"
                      >
                        {names[m.sender_id]}
                      </Link>
                    ) : (
                      "Former member"
                    )}
                  </p>
                )}
                <p className="break-words whitespace-pre-wrap">{m.body}</p>
                <p className={`mt-1 text-right text-[10px] ${mine ? "text-rose" : "text-muted"}`}>
                  <span className="sr-only">{mine ? "You" : (names[m.sender_id] ?? "Former member")}, </span>
                  {timeLabel(m.created_at)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-medium text-wine-700">
          <IconAlert /> {error}
        </p>
      )}

      <form onSubmit={send} className="mt-3 flex items-center gap-2 rounded-full border border-line bg-paper p-1.5 pl-4 focus-within:border-oxblood focus-within:ring-4 focus-within:ring-oxblood/10">
        <label htmlFor="chat-input" className="sr-only">
          Message your team
        </label>
        <input
          id="chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={LIMITS.messageMax}
          placeholder="Message your team…"
          autoComplete="off"
          enterKeyHint="send"
          className="min-w-0 flex-1 bg-transparent py-2 text-[16px] outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label={sending ? "Sending" : "Send"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-oxblood text-ivory transition hover:bg-oxblood-800 active:scale-95 disabled:opacity-40"
        >
          {sending ? (
            <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <IconSend className="h-5 w-5" />
          )}
        </button>
      </form>
    </div>
  );
}
