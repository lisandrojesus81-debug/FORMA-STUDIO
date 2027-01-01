# FORMA Workspace — initial foundation

## Included in this version

- `/login` and `/register` screens.
- Supabase Auth integration through server-side Next.js route handlers.
- HTTP-only session cookies (access and refresh tokens are not exposed to browser JavaScript).
- Protected `/workspace` overview route.
- Responsive Workspace shell with Dark and Light themes.
- Database migration for profiles, projects, memberships, templates, saved templates, messages, files, activity and email events.
- Row Level Security policies for user-owned and project-member data.

## Configure Supabase

1. Create a Supabase project.
2. In Project Settings → API, copy the Project URL and anon/public key.
3. Copy `.env.example` to `.env.local` in this frontend folder.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` to the same project values.
6. In Supabase SQL Editor, run `04-DATABASE/migrations/002_forma_workspace.sql`.
7. In Supabase Authentication → URL Configuration, set the local site URL to `http://localhost:3000`.
8. Choose whether email confirmation is required in Authentication → Providers → Email.

Never put the service role key in a `NEXT_PUBLIC_` variable or commit `.env.local`.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000/register` to create an account. If email confirmation is enabled, confirm the email before signing in. Then use `/login`; successful sign-in redirects to `/workspace`.

## Important implementation boundary

This is the authentication and Workspace foundation, not the finished client-management product. The dashboard currently displays empty states and structural navigation. Project CRUD, file uploads, messaging, email synchronization, templates and admin workflows still need to be implemented against the database. The Resend email service remains separate and is not required for Supabase login.

The initial auth routes call Supabase Auth directly and keep tokens in HTTP-only cookies. A production release should add refresh-token rotation, robust CSRF/origin protection, account recovery, email verification UX, audit logging, and automated security tests before launch.
