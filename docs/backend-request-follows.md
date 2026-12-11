# Backend request: follows

**From:** frontend · **For:** backend owner · **Status:** requested

The new design has a **Following** tab on Home (projects posted by people you follow) and a
**Follow** button plus follower/following counts on profiles. Profiles are a big part of the
pitch, so we'd like this in the API.

Until it ships, the frontend uses a stand-in (`app/_follows/`) that stores follows in a
cookie on the device and reads projects through `getProfilePage()`. It uses the exact
function names and types below, so switching over is one import change per file.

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
| `getFollowingFeed()` | `Promise<FollowingProject[]>` | Projects posted by people the viewer follows, newest first. Same filters as `getFeed()` would be nice (recruiting only, not the viewer's own), but include `status` so we can label it |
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
