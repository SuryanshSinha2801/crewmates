"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
// Swap to "@/lib/api/actions" once the backend ships follows (docs/backend-request-follows.md).
import { followUser, unfollowUser } from "@/app/_follows/actions";

export function FollowButton({ userId, initial }: { userId: string; initial: boolean }) {
  const router = useRouter();
  const [following, setFollowing] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function toggle() {
    setError(null);
    start(async () => {
      const result = following ? await unfollowUser(userId) : await followUser(userId);
      if (!result.ok) {
        if (result.error.code === "NOT_SIGNED_IN") router.push("/login");
        setError(result.error.message);
        return;
      }
      setFollowing(!following);
      router.refresh();
    });
  }

  return (
    <div className="flex-1 sm:flex-none">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={following}
        className={`inline-flex min-h-10 w-full items-center justify-center rounded-xl px-6 text-sm font-semibold transition active:scale-[.98] disabled:opacity-60 sm:w-auto ${
          following ? "bg-sand text-charcoal hover:bg-sand-deep/60" : "bg-oxblood text-ivory hover:bg-oxblood-800"
        }`}
      >
        {pending ? (following ? "Unfollowing…" : "Following…") : following ? "Following" : "Follow"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-wine-700">
          {error}
        </p>
      )}
    </div>
  );
}
