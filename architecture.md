# Architecture

Crewmates is one Next.js site on Vercel backed by one Supabase project. Supabase provides the database,
sign-in and live chat, so there is no separate server to run. Both have free tiers that cover a hackathon.

## System overview

```mermaid
flowchart LR
    Browser["Student's phone or laptop<br/>opens the public link"]
    Vercel["Next.js app on Vercel<br/>pages, server code,<br/>sign-in callback (VIT recheck)"]
    Google["Google sign-in<br/>confirms the account,<br/>returns the email"]

    subgraph Supabase["Supabase (hosted)"]
        Realtime["Realtime<br/>pushes new messages<br/>to team members"]
        Postgres["Postgres<br/>5 tables, row level security,<br/>ranking function"]
        Auth["Auth<br/>Google provider + trigger<br/>that rejects non-VIT emails"]
    end

    Browser -->|loads pages| Vercel
    Browser <-->|live chat| Realtime
    Vercel -->|reads and writes| Postgres
    Auth <-->|sign-in| Google
```

| Component | Role |
| --- | --- |
| Next.js app (Vercel) | Renders pages, runs server actions, handles the OAuth callback and rechecks the email domain |
| Supabase Auth | Google sign-in; a database trigger rejects any new user whose email is not a VIT address |
| Supabase Postgres | All app data, row level security policies, and the `ranked_projects` function |
| Supabase Realtime | Streams new rows in `messages` to members of that project |

**Environments.** Each teammate runs `npm run dev` locally against the shared Supabase project.
Every push to `main` redeploys the Vercel site. Everything needs internet; keep a phone hotspot
ready for the demo.

## User flow

Both sides are students. The same student can post their own project and join other people's.

```mermaid
flowchart TD
    subgraph Joiner["Student looking to join"]
        A[Sign in with Google] --> B{VIT email?}
        B -- no --> X[Rejected]
        B -- yes --> C[Set up profile and skills]
        C --> D[Browse the ranked feed]
        D --> E[Request to join]
    end

    subgraph Poster["Student who posted it"]
        P[Post a project]
        R[Review the request] --> S{Accept?}
        S -- no --> N[Declined]
    end

    P -- listed in matching feeds --> D
    E -- request + note --> R
    S -- yes --> CHAT[Student joins the team and its group chat]
```

## Data model

```mermaid
erDiagram
    profiles ||--o{ projects : posts
    profiles ||--o{ follows : follows
    profiles ||--o{ follows : followed_by
    profiles ||--o{ project_members : "is on"
    projects ||--o{ project_members : has
    profiles ||--o{ join_requests : sends
    projects ||--o{ join_requests : receives
    projects ||--o{ messages : "chat of"
    profiles ||--o{ messages : sends
```

| Table | Key columns | Purpose |
| --- | --- | --- |
| `profiles` | `id` (= auth user id), `email`, `full_name`, `branch`, `year`, `bio`, `skills[]`, `interests[]`, `looking_for[]`, `availability`, `avatar_url`, `onboarded` | One row per student, created at first sign-in |
| `follows` | `follower_id`, `followee_id`, `created_at` | Persistent follows used for profile counts and the Following feed |
| `projects` | `id`, `owner_id`, `title`, `description`, `category`, `skills_needed[]`, `tags[]`, `team_size`, `status`, `created_at` | A project a student posted for others to join |
| `project_members` | `project_id`, `user_id`, `role` (owner / member), `joined_at` | Who is on each team; decides who can read the chat |
| `join_requests` | `id`, `project_id`, `user_id`, `message`, `status` (pending / accepted / declined), `created_at` | A student asking to join; accepting adds a `project_members` row |
| `messages` | `id`, `project_id`, `sender_id`, `body`, `created_at` | Group chat messages, delivered live through Realtime |

Skills and interests come from a fixed tag list in the app code, so spelling stays consistent and
matching works.

## Matching and ranking

Each open project gets a score against the signed-in student, and the feed is sorted from highest
to lowest. Skills count most, because a project needs people who can do the work.

```
score = 3·S + 2·I + 2·C + R
```

| Term | Meaning | Values |
| --- | --- | --- |
| S | Skills the project needs that the student has | 0 or more |
| I | Project tags that match the student's interests | 0 or more |
| C | Project category is one the student is looking for | 0 or 1 |
| R | Recency of the post | 1 if under 7 days old, 0.5 if under 30 days, else 0 |

- Hidden from the feed: the student's own projects, projects they already joined, and full teams.
- Ties go to the newest post.
- Each card shows a match label ("Matches 3 of 4 skills") and highlights the matching tags.
- The score runs in a Postgres function, so the database does the sorting and the weights are easy
  to tune.

## Security and access

Only VIT emails get in, and the database itself enforces who can see what. The UI hiding a button
is never the only protection.

- **VIT student sign-in only, checked twice.** Only `@vitstudent.ac.in` accounts are accepted; staff
  (`@vit.ac.in`) and personal accounts are not. The Google sign-in screen hints at that domain, but a hint
  can be bypassed. A database trigger rejects any new account whose domain is not in
  `allowed_email_domains`, and the app's sign-in callback checks again and signs the user out with a
  clear message.
- **Row level security on every table.**
    - `profiles`: any signed-in student can read; only you can edit your own.
    - `projects`: any signed-in student can read; only the owner can edit or delete.
    - `join_requests`: visible to the sender and the project owner; only the owner can accept or decline.
    - `project_members`: rows are added only by accepting a request, never directly by the student.
    - `messages`: only members of that project can read or send.
- **Secrets.** The Supabase service key and the Google client secret live only in Vercel and
  Supabase settings, never in this repository.
