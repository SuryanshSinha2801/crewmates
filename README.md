# Crewmates

A web app where VIT students find projects to join and teammates to build with.
Built for the internal hackathon, campus innovation track.

> **Live:** https://crewmates-woad.vercel.app. Every push to `main` deploys automatically
> (see [Deployment](#deployment)). Full design in [architecture.md](architecture.md).

## The problem

Students with project ideas can't find people who have the skills they need, and students who want to
contribute can't see what is being built. Today this happens through WhatsApp groups and word of mouth,
so most matches never happen.

## What it does

Students post their own project ideas and build the teams for them; no faculty member or admin posts on
their behalf. Every student sets up a profile with their skills and interests, and the app ranks open
projects by how well they match, best match first. Once a student joins a project, the team gets a group
chat inside the app.

### Features

| Feature | What the user can do |
| --- | --- |
| Sign-in | Sign in with Google. Only `@vitstudent.ac.in` accounts are accepted; everything else is rejected. |
| Profile and preferences | Add branch, year, skills, interests, availability and the kinds of project they want. |
| Post a project | Post their own project idea: title, description, skills needed, category, team size. The student who posts it owns its group. |
| Ranked feed ("For you") | See open projects sorted by match score, with the matching skills highlighted. |
| Explore | Browse every open project by category, with the best matches shown first. |
| Search | Search projects by title, skill, category or who posted them, with category filters. |
| Follow students | Follow students from their profiles; their open projects appear in the Following tab, and profiles show follower counts. |
| Join requests | Ask to join with a short note. The student who posted the project accepts or declines. |
| Team chat | Real-time group chat for each project's team, members only, on the project page or full screen under Chats. |
| Owner tools | Change team capacity (never below the current team), remove members, set the status (recruiting, in progress, completed) or delete the project. |
| My projects | Projects you posted (with new-request counts), teams you're on and your join requests. |

### Not built yet

- Private one-to-one messages
- Notifications for join requests and messages
- A showcase of finished projects
- Report button and moderation view

## Tech stack

| Part | Choice |
| --- | --- |
| Frontend and server code | [Next.js](https://nextjs.org) (App Router, TypeScript, Tailwind CSS) |
| Hosting | [Vercel](https://vercel.com), deployed by GitHub Actions on every push to `main` (Node.js 24) |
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
   `schema.sql` always describes the full, current database. For a project created **before** a change,
   run the matching file from [`supabase/migrations/`](supabase/migrations/) instead, oldest first:
   - [`20261211_server_synced_follows.sql`](supabase/migrations/20261211_server_synced_follows.sql):
     adds the `follows` table.
   - [`20261211_lock_down_function_execute.sql`](supabase/migrations/20261211_lock_down_function_execute.sql):
     blocks internal database functions from the public API.

   Both are already applied to the live project.
2. **Google OAuth client.** In [Google Cloud Console](https://console.cloud.google.com) → Google Auth Platform:
   - Branding: app name, support email, home page `https://crewmates-woad.vercel.app`, privacy policy
     `https://crewmates-woad.vercel.app/privacy`, authorised domains `<your-project-ref>.supabase.co` and
     `crewmates-woad.vercel.app`.
   - Audience: **External**, then **Publish app**. Data Access: only `openid`, `userinfo.email` and
     `userinfo.profile` (no verification review needed).
   - Clients → Create client → **Web application**. Authorised JavaScript origins: `http://localhost:3000`
     and `https://crewmates-woad.vercel.app`. Authorised redirect URI:
     `https://<your-project-ref>.supabase.co/auth/v1/callback`
     (copy it from Supabase → Authentication → Sign In / Providers → Google).
3. **Turn on Google in Supabase.** Authentication → Sign In / Providers → Google: enable it and paste the
   client ID and secret. Turn the **Email** provider off; Crewmates only uses Google.
4. **Redirect URLs.** Authentication → URL Configuration: Site URL `https://crewmates-woad.vercel.app`;
   Redirect URLs `https://crewmates-woad.vercel.app/**` and `http://localhost:3000/**`.
5. **Keys.** Connect → App Frameworks → Next.js: copy the project URL and publishable key into `.env.local`
   and share them with the team.

## Deployment

The live site is **https://crewmates-woad.vercel.app**. It is a Vercel project owned by a teammate's Vercel
account, so it can't link to this repo directly; GitHub Actions builds and deploys instead.

- **Workflow:** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on every push to `main`
  (and from the Actions tab via **Run workflow**). It pulls the Vercel project's settings and env vars,
  builds with the Vercel CLI and deploys to production.
- **Secret:** the repo secret `VERCEL_TOKEN` (Settings → Secrets and variables → Actions) must hold a token
  from the Vercel project owner. Without it the workflow fails.
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set in the
  Vercel project, not in GitHub.
- **Node.js 24:** `package.json` pins `"engines": { "node": "24.x" }`. The Vercel project setting (26.x) is
  rejected by the Vercel CLI, and `engines` takes precedence over it.
- **Check a deploy:** GitHub → Actions → "Deploy to Vercel". A failed run means the site keeps the
  previous version.

### Public link through a tunnel (backup if Vercel is down)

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
| `app/page.tsx` | Home: public landing page when signed out; For you and Following feeds when signed in |
| `app/privacy` | Public privacy policy (needed for Google's OAuth publishing) |
| `app/explore`, `app/search` | Browse open projects by category; search projects and skills |
| `app/profile/edit`, `app/profile/[id]` | Onboarding / profile form, profile page with follow button and counts |
| `app/projects/new` | Post a project |
| `app/projects/[id]` | Project page: join requests, team, owner tools, team chat (`chat.tsx`) |
| `app/chats` | All your team chats, and a full-screen chat per team |
| `app/my` | Projects I posted, teams I'm on, my requests |
| `components/` | Shared UI: navigation, feed cards, covers, forms, motion |
| `lib/constants.ts` | Skill, interest and category lists used for matching, and input limits |
| `lib/supabase/` | Supabase clients for server and browser |
| `proxy.ts` | Refreshes the session and sends signed-out visitors to `/login` (`/`, `/login`, `/privacy` are public) |
| `supabase/schema.sql` | The full database: tables, row level security, triggers, ranking function, grants |
| `supabase/migrations/` | Incremental SQL changes for projects created before a change |
| `supabase/seed.sql` | Demo students and projects |
| `.github/workflows/deploy.yml` | Deploys `main` to Vercel |

## Build plan

| Phase | Delivers | Status |
| --- | --- | --- |
| 1. Setup | Next.js app, Supabase project, Google sign-in key, first Vercel deploy | Done |
| 2. Sign-in and profiles | VIT-only sign-in, onboarding form, profile page | Done |
| 3. Projects and feed | Post a project, project page, ranked feed, explore, search | Done |
| 4. Join requests and chat | Request to join, accept or decline, team chat, follows | Done |
| 5. Polish and demo prep | Mobile layout check, end-to-end test on two phones, demo rehearsal | In progress |

## Open questions

- Should private one-to-one messages be in the MVP?
- How is bad content handled: report button only, or an admin view as well?
