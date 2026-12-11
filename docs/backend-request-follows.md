# Backend request: follows

**Status:** implemented in `lib/api/queries.ts` and `lib/api/actions.ts`.

The new design has a **Following** tab on Home (projects posted by people you follow) and a
**Follow** button plus follower/following counts on profiles. Profiles are a big part of the
pitch, so we'd like this in the API.

Follows are stored in Supabase, so they persist across devices. Existing Supabase projects
must apply `supabase/migrations/20261211_server_synced_follows.sql`; fresh projects get the
table and policies from `supabase/schema.sql`.

## Database

```sql
create table follows (
  follower_id uuid not null references profiles(id) on delete cascade,
  followee_id uuid not null references profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index on follows (followee_id);
```

RLS: any signed-in student can read; insert/delete only where `follower_id = auth.uid()`.

## Reads (`@/lib/api/queries`, server only)

| Function | Returns | Notes |
|---|---|---|
| `getFollowState(userId)` | `Promise<FollowState>` | Counts and whether the viewer follows them |
| `getFollowingFeed()` | `Promise<FollowingProject[]>` | Newest open projects from followed students, using the same visibility and availability filters as `getFeed()` |
| `getFollowing(userId)` / `getFollowers(userId)` | `Promise<ProfileSummary[]>` | Nice to have, for lists behind the counts |

## Writes (`@/lib/api/actions`)

| Function | Returns | Errors |
|---|---|---|
| `followUser(userId)` | `Promise<ActionResult>` | NOT_SIGNED_IN, NOT_FOUND, VALIDATION (can't follow yourself). Following twice is a no-op, not an error |
| `unfollowUser(userId)` | `Promise<ActionResult>` | NOT_SIGNED_IN |

## Types (`@/lib/api`)

```ts
type FollowState = {
  followers: number;
  following: number;
  isFollowing: boolean; // viewer follows this user
  isMe: boolean;
};

type FollowingProject = Project & {
  owner: OwnerSummary;
  member_count: number;
  matched_skills: string[]; // skills_needed the viewer has, like RankedProject
};
```

Optional, also helpful: add `followers` and `following` counts to `ProfilePageData` so the
profile page needs one call.

Questions or a different shape is fine; tell us and we'll adapt the UI.
