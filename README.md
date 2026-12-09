# VIT Collab

A web app where VIT students find projects to join and teammates to build with.
Built for the internal hackathon, campus innovation track.

> Status: planning. The app has not been scaffolded yet. See [architecture.md](architecture.md) for the full design.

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
| VIT-only sign-in | Sign in with Google. Accounts without a VIT email are rejected. |
| Profile and preferences | Add branch, year, skills, interests, availability and the kinds of project they want. |
| Post a project | Post their own project idea: title, description, skills needed, category, team size. The student who posts it owns its group. |
| Ranked feed | See open projects sorted by match score, with the matching skills highlighted. |
| Join requests | Ask to join with a short note. The student who posted the project accepts or declines. |
| Project chat | Real-time group chat for each project's team, members only. |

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
| Sign-in | Supabase Auth with the Google provider, restricted to VIT emails |
| Live chat | Supabase Realtime |

## Getting started

The code is not in the repository yet. Once it is, local setup will be:

```bash
git clone https://github.com/SuryanshSinha2801/vit-collab.git
cd vit-collab
npm install
cp .env.example .env.local   # add the Supabase URL and anon key
npm run dev                  # http://localhost:3000
```

### One-time setup (one person does this)

- [ ] Create a free Supabase project and run the schema script
- [ ] Create a Google OAuth client in Google Cloud Console, with the Supabase callback URL as the redirect
- [ ] Turn on the Google provider in Supabase with that client ID and secret
- [ ] Connect this repository to Vercel
- [ ] Add the Supabase URL and anon key to Vercel and to each teammate's `.env.local`
- [ ] Add the Vercel URL to Supabase's allowed redirect URLs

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

- Which email domains count as VIT? Assumed `@vitstudent.ac.in` (students) and `@vit.ac.in` (staff).
- Final app name. "VIT Collab" is a placeholder.
- Should private one-to-one messages be in the MVP?
- How is bad content handled: report button only, or an admin view as well?
