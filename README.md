# Crewmates

A web app where VIT students find projects to join and teammates to build with.
Built for the internal hackathon, campus innovation track.

> Status: MVP code in place (sign-in, profiles, ranked feed, join requests, live chat). Needs a Supabase
> project to run; see [Getting started](#getting-started). Full design in [architecture.md](architecture.md).

## The problem

Students with project ideas can't find people who have the skills they need, and students who want to
contribute can't see what is being built. Today this happens through WhatsApp groups and word of mouth,
so most matches never happen.

## What it does

Students post their own project ideas and build the teams for them; no faculty member or admin posts on
their behalf. Every student sets up a profile with their skills and interests, and the app ranks open
projects by how well they match, best match first. Once a student joins a project, the team gets a group
chat inside the app.

### MVP features

| Feature | What the user can do |
| --- | --- |
| VIT-only sign-in | Sign in with Google. Only `@vitstudent.ac.in` accounts are accepted; everything else is rejected. |
| Profile and preferences | Add branch, year, skills, interests, availability and the kinds of project they want. |
| Post a project | Post their own project idea: title, description, skills needed, category, team size. The student who posts it owns its group. |
| Ranked feed | See open projects sorted by match score, with the matching skills highlighted. |
| Join requests | Ask to join with a short note. The student who posted the project accepts or declines. |
| Project chat | Real-time group chat for each project's team, members only. |
| Follow students | Follow project creators and see their open projects in a synced Following feed. |

### Stretch goals

- Feed filters and search
- Private one-to-one messages
- Notifications for join requests and messages
- Project status and a showcase of finished projects
- Report button and moderation view

## Tech stack

| Part | Choice |
| --- | --- |
| Frontend and server code | [Next.js](https://nextjs.org) (App Router, TypeScript, Tailwind CSS) |
| Hosting | [Vercel](https://vercel.com) (public link, redeploys on every push) |
| Database | [Supabase](https://supabase.com) Postgres with row level security |
| Sign-in | Supabase Auth with the Google provider, restricted to `@vitstudent.ac.in` |
| Live chat | Supabase Realtime |

## Getting started

### Run it locally (every teammate)

```bash
git clone https://github.com/SuryanshSinha2801/crewmates.git
cd crewmates
npm install
cp .env.example .env.local   # paste the Supabase URL and publishable key (ask whoever set up Supabase)
npm run dev                  # http://localhost:3000
```

### One-time setup (one person does this, about 15 minutes)

1. **Supabase project.** Create a free project at [supabase.com](https://supabase.com) (region: Mumbai).
   In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/seed.sql`](supabase/seed.sql)
   for demo projects.
   For an existing project created before follows were added, also run
   [`supabase/migrations/20261211_server_synced_follows.sql`](supabase/migrations/20261211_server_synced_follows.sql)
   in SQL Editor.
2. **Google OAuth client.** In [Google Cloud Console](https://console.cloud.google.com) → APIs & Services:
   - OAuth consent screen: type **External**, fill in the app name and support email.
   - Credentials → Create credentials → OAuth client ID → **Web application**.
   - Authorized JavaScript origins: `http://localhost:3000` (add the Vercel URL later).
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
     (copy it from Supabase → Authentication → Sign In / Providers → Google).
3. **Turn on Google in Supabase.** Authentication → Sign In / Providers → Google: enable it and paste the
   client ID and secret.
4. **Redirect URLs.** Authentication → URL Configuration: Site URL `http://localhost:3000`; add
   `http://localhost:3000/**` and later `https://<your-app>.vercel.app/**` to Redirect URLs.
5. **Keys.** Project Settings → API: copy the project URL and publishable key into `.env.local`
   and share them with the team.
6. **Deploy.** Import this repo on [Vercel](https://vercel.com/new), add the same two env vars, deploy,
   then add the Vercel URL to steps 2 and 4.

### Public link through a tunnel (round 1, instead of Vercel)

The app runs on one laptop and an Oracle Cloud VM (or any tunnel) gives it a public HTTPS address.
Supabase stays the same.

1. On the laptop, run the production build (faster than `npm run dev`, and dev mode blocks
   requests from other domains):
   ```bash
   npm run build
   npm start            # serves on http://localhost:3000
   ```
2. Point the tunnel at `localhost:3000` over **HTTPS** (Google sign-in needs it). For an Oracle VM
   with nginx, forward the port from the laptop and let nginx terminate TLS:
   ```bash
   ssh -N -R 3000:localhost:3000 <user>@<vm-public-ip>
   ```
   ```nginx
   location / {
     proxy_pass http://127.0.0.1:3000;
     proxy_http_version 1.1;
     proxy_set_header Host $host;
     proxy_set_header X-Forwarded-Host $host;
     proxy_set_header X-Forwarded-Proto https;
     proxy_set_header Upgrade $http_upgrade;
     proxy_set_header Connection "upgrade";
   }
   ```
3. In Supabase → Authentication → URL Configuration, add `https://<tunnel-host>/**` to Redirect URLs.
   Google needs no change: it always redirects to Supabase, not to the app.
4. The laptop has to stay awake and online during the demo. If the tunnel address changes,
   update step 3.

The app reads `X-Forwarded-Host`, so sign-in redirects go back to the tunnel address, not `localhost`.

### Allowed email domains

Only VIT student accounts (`@vitstudent.ac.in`) can sign in; staff addresses (`@vit.ac.in`) are not allowed.
The allowed domains live in the `allowed_email_domains` table.
To let a judge or tester sign in with another domain, run in SQL Editor:

```sql
insert into allowed_email_domains (domain) values ('gmail.com');   -- remove it again after the demo
```

## Work split

- **Backend** (repo owner): `supabase/`, `lib/api/`, `lib/supabase/`, `lib/constants.ts`, `lib/types.ts`,
  `proxy.ts`, `app/auth/`.
- **Frontend** (team): everything else in `app/` and `components/`, plus all design decisions.
- The two sides meet only at the typed API in `lib/api/`. Frontend code never imports Supabase.
- Frontend brief, API reference and acceptance checklist: `FRONTEND_SPEC.md`, shared with the frontend team
  by the backend owner. The function signatures and comments in `lib/api/` are the source of truth.

## Project structure

| Path | What's there |
| --- | --- |
| `lib/api/` | Backend API for the frontend: `queries` (reads), `actions` (writes), `client` (sign-in, chat), types, validation |
| `app/login`, `app/auth/callback` | Google sign-in and the VIT email check |
| `app/page.tsx` | Ranked project feed |
| `app/profile/edit`, `app/profile/[id]` | Onboarding / profile form, profile page |
| `app/projects/new` | Post a project |
| `app/projects/[id]` | Project page: join requests, team, live chat (`chat.tsx`) |
| `app/my` | Projects I posted, teams I'm on, my requests |
| `lib/constants.ts` | Skill, interest and category lists used for matching |
| `lib/supabase/` | Supabase clients for server and browser |
| `proxy.ts` | Refreshes the session and sends signed-out visitors to `/login` |
| `supabase/schema.sql` | Tables, row level security, triggers, ranking function |
| `supabase/migrations/` | Incremental SQL changes for existing Supabase projects |
| `supabase/seed.sql` | Demo students and projects |

## Build plan

| Phase | Delivers |
| --- | --- |
| 1. Setup | Next.js app, Supabase project, Google sign-in key, first Vercel deploy |
| 2. Sign-in and profiles | VIT-only sign-in, onboarding form, profile page |
| 3. Projects and feed | Post a project, project page, ranked feed |
| 4. Join requests and chat | Request to join, accept or decline, live project chat |
| 5. Polish and demo prep | Seed data, mobile layout check, demo rehearsal |

Phases 3 and 4 can run in parallel once the database is set up.

## Open questions

- Should private one-to-one messages be in the MVP?
- How is bad content handled: report button only, or an admin view as well?
