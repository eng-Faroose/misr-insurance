# School Results — Misr Insurance / مصر التأمين

Bilingual (Arabic default, RTL; English, LTR) web app where students view one exam result using national ID + seat number + exam session, and an admin creates sessions, imports results from Excel, manages results, and edits subject maxima.

## Stack

- Next.js 16 (App Router, TypeScript) + React 19 + Tailwind CSS. Node.js 20.9 or newer required.
- SheetJS (`xlsx`) on the server only
- Persistence: local `data/` folder in development, Vercel Blob in production. No Supabase (dropped by decision).
- Admin auth: single password from env + signed HttpOnly cookie (no public sign-up)
- Next.js 16 conventions: `cookies()`, `headers()`, route `params` and page `searchParams` are async and awaited everywhere.
- Known dependency caveat: `xlsx@0.18.5` is the last version on npm and has open advisories (prototype pollution, ReDoS) fixed only in the SheetJS CDN builds (0.20.x). It runs server-side on admin-uploaded files only; swap to the CDN tarball or another parser if that matters.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Upgrading from the earlier Next 14 lockfile: delete `node_modules` and `package-lock.json`, then run `npm install` (picks up Next 16 + React 19).

`.env.local` needs:

```env
ADMIN_PASSWORD=choose-a-strong-password
SESSION_SECRET=at-least-16-random-characters
BLOB_READ_WRITE_TOKEN=
```

- Public page: http://localhost:3000
- Admin: http://localhost:3000/admin (sign in with `ADMIN_PASSWORD`)

Seed data is returned automatically while `data/store.json` does not exist. The first admin write creates `data/store.json` and `data/uploads/`.

## Seed data (fake, for testing)

| Track (section) | Session | Name | National ID | Seat |
| --- | --- | --- | --- | --- |
| Wheelers (W4) | Term 1 — Midterm | أحمد محمد علي | `30101011234567` | `1001` |
| Wheelers (W1) | Term 1 — Midterm | سارة خالد حسن | `30102021234568` | `1002` |
| Wheelers (W3) | Term 1 — Midterm | يوسف إبراهيم سالم | `30103031234569` | `1003` |
| Juniors (J4) | Term 1 — Midterm | مريم عادل محمود | `30201011234561` | `2001` |
| Juniors (J1) | Term 1 — Midterm | عمر طارق فؤاد | `30202021234562` | `2002` |
| Juniors (J3) | Term 1 — Midterm | نور الهدى سمير | `30203031234563` | `2003` |

Seed rows exercise the display rules: يوسف has a missing core mark (الاستثمار) and a missing non-added mark (التربية الدينية); عمر has missing Religion and Pro & AI; نور has a missing core mark (المالية). Seed batches have no stored `.xlsx` file.

## Admin area

- `/admin/login` — password sign-in, rate-limited (5 attempts / 10 min / IP).
- `/admin` — create exam sessions (class, term, exam name, Arabic + English student-visible labels), list sessions with result counts, sample Excel downloads, **Clear all**.
- `/admin/upload` — choose session, pick `.xlsx`, see preview (first 10 rows, valid/skipped counts, all problems/warnings), then confirm. Nothing is written until confirm, and confirm re-parses and re-validates the file against current data.
- `/admin/results` — per-session table with client-side search (name, national ID, seat), per-row delete with confirmation, and batch list with batch delete (confirmation names the row count). Deleting a batch removes only its rows and its stored Excel file.
- `/admin/subjects` — per class: rename subjects, edit maxima, toggle `counts_toward_total`, add subjects, delete subjects that no recorded mark references. Changes reflect on the public result immediately and recalculate percentage.

**Clear all** deletes all results, batches, uploaded files, and exam sessions. Subjects and their maxima are kept.

## Excel format

Columns are matched by **header name**, not position, so right-to-left sheets work. Header row can use the Arabic/English forms below and common bilingual variants.

### Wheelers

Header order used in the sheet (م first):

`م` · `الرقم القومي` · `رقم الجلوس` · `الاسم` · `Class` · `اللغة العربية` · `English` · `Math` · `Investment` · `الدراسات` · `المجموع` · `النسبة المئوية` · `التربية الدينية`

| Subject | Max | Counts in total | Sheet column |
| --- | --- | --- | --- |
| Arabic | 5 | yes | اللغة العربية |
| English | 5 | yes | English |
| Math | 5 | yes | Math |
| Investment | 4 | yes | Investment |
| Studies | 2 | yes | الدراسات |
| Religion | 2 | no | التربية الدينية |
| ICT | 10 | no | not in sheet; optional extra column `ICT` accepted |

### Juniors

Header order used in the sheet (م first):

`م` · `الرقم القومي` · `رقم الجلوس` · `الاسم` · `Class` · `اللغة العربية` · `English` · `Math` · `Financial` · `المجموع` · `النسبة المئوية` · `التربية الدينية` · `Pro & AI` · `التربية الوطنية`

| Subject | Max | Counts in total | Sheet column |
| --- | --- | --- | --- |
| Arabic | 10 | yes | اللغة العربية |
| English | 10 | yes | English |
| Math | 10 | yes | Math |
| Financial | 8 | yes | Financial |
| Religion | 4 | no | التربية الدينية |
| Pro & AI | 20 | no | Pro & AI |
| National Education | 4 | no | التربية الوطنية |

Juniors has **no ICT** (owner correction; the original brief said both classes).

### Import rules

- Required headers: the listed common columns + every sheet subject column for the chosen class. Missing, unknown, or duplicated headers reject the whole file before any preview rows are accepted. An `ICT` column is optional for wheelers only; an `ICT` column on a juniors file is rejected as unknown.
- Any other extra column is rejected.
- The `Class` cell holds the student's section code: `W1`–`W4` for Wheelers, `J1`–`J4` for Juniors. Matching is case-insensitive, spaces are ignored, Arabic digits are accepted (`w٣` → `W3`). The chosen exam session's track still defines subjects and totals.
- `المجموع` (Total) is compared with the server-computed sum of counted subjects. A mismatch is a warning and the computed total is used. A missing/non-numeric sheet total is a warning.
- `النسبة المئوية` (Percentage) in the sheet is ignored. Percentage = computed total ÷ sum of counted maxima × 100, shown with 2 decimals.
- Row skipped (error) when: national ID is not 14 digits; seat number empty; name empty; `Class` cell empty or not a valid section code for the track (`W1`–`W4` / `J1`–`J4`); a present mark is non-numeric, negative, or above that subject's current maximum; national ID already exists in the same exam session; national ID duplicates an earlier row in the same file (first occurrence wins; the later row is reported with the first row number).
- Total mismatch is warning only, so the row is still imported.
- Empty subject cells are allowed. Missing core marks show `- / max` with a note and are excluded from the total. Missing non-added marks are simply not rendered.
- Maximum upload size is 5 MB; `.xlsx` only.

### Sample files

- Download from the admin Exams page: `/api/samples/wheelers`, `/api/samples/juniors`.
- Or run `npm run samples` to write `samples/wheelers-sample.xlsx` and `samples/juniors-sample.xlsx`. Both contain the fake seed students above, with RTL sheet view enabled.

## Persistence and deploying to Vercel

Vercel serverless functions cannot persist files written to the project folder: the app bundle is read-only and `/tmp` is temporary and not shared. Therefore:

- **Local dev:** `data/store.json` and `data/uploads/` (gitignored).
- **Vercel:** Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set. The store is one JSON blob (new unguessable URL on every write, old one deleted) and each upload is a blob under `school-results-uploads/`.

### Push to GitHub

```bash
cd F:/Projects/school-results
git init
git add .
git status
git commit -m "School results app"
git branch -M main
git remote add origin https://github.com/<account>/school-results.git
git push -u origin main
```

`.gitignore` keeps `.env.local`, `.env`, `data/`, `node_modules/`, `.next/` and `next-env.d.ts` out of the repo. Check `git status` before committing: no secrets, no `data/`.

### Import in Vercel

1. Vercel dashboard → Add New → Project → import the GitHub repo. Framework preset: Next.js. No build setting changes needed.
2. Project → Storage → Blob → create a store and connect it to the project (this sets `BLOB_READ_WRITE_TOKEN`), or paste a token manually.
3. Project → Settings → Environment Variables: add `ADMIN_PASSWORD`, `SESSION_SECRET` (16+ chars), confirm `BLOB_READ_WRITE_TOKEN`. Apply to Production (and Preview if wanted).
4. Node.js version: 20.9+ required (Vercel default is newer).
5. Deploy. On a fresh Blob store the fake seed data appears, so the app is testable immediately. Use **Clear all** then create real sessions.
6. Run `npm install && npm run build` locally before pushing if you want to check types.

Known limits of this design:

- Blob mode has no cross-instance write lock; single-admin use is assumed.
- Vercel Blob objects are public-by-URL (names are unguessable and URLs are never shown on public pages). Use private storage if that is not acceptable.
- Lookup/login rate limiting is in-memory per serverless instance, so it is best-effort on Vercel.

## Security and privacy

- Every `/admin` page and every admin server action checks the signed admin cookie server-side (`requireAdmin`). The login sets an HttpOnly, SameSite=Lax cookie, `Secure` in production, HMAC-SHA256 signed, 8-hour expiry.
- Public lookup requires session + national ID + seat number. Only a single matched row is returned. Wrong seat, unknown ID, and missing session produce the same generic "no result found" message. No endpoint lists students.
- Server-side validation on every action and on import. Preview output is never trusted; confirm decodes the submitted file again and re-validates against current data.
- Lookup attempts are limited to 10 per 10 minutes per IP and per national ID (in-memory). National IDs and full result payloads are not logged.

## Decisions made where the brief was silent or changed

- Supabase removed at the owner's request; local folder + Vercel Blob instead (see `docs/adr/0001-hybrid-file-and-vercel-blob-store.md`).
- Maxima and subjects exactly as supplied by the owner: wheelers total 21 (5/5/5/4/2) + Religion 2 + ICT 10; juniors total 38 (10/10/10/8) + Religion 4 + Pro & AI 20 + National Education 4; no ICT for juniors.
- App name `Misr Insurance` / `مصر التأمين`; track labels `الويلرز` / `الجونيورز`; student section codes `W1`–`W4` (Wheelers) and `J1`–`J4` (Juniors) read from the Excel `Class` column and shown with the track on the result page (`الويلرز — W4`); header logos are the provided `public/mainlogo.jpeg` and `public/wezara.jpeg`.
- Exam sessions kept: term and exam name are free text, labels are required in both languages, unique per class + term + exam name (case-insensitive).
- Admin auth is one env password (no email, no Supabase Auth).
- Deleting a subject is refused while any recorded numeric mark references it (the button is hidden and the action re-checks).
- ICT marks come only from an optional `ICT` column in wheelers files; otherwise they stay empty and never render.
- Totals/percentage are computed values (see `docs/adr/0002-compute-total-and-percentage.md`).
- Total is shown as recorded total over the summed counted maxima: `19/21` for Wheelers, `34.5/38` for Juniors, on both the public result card and the admin results table.
- Percentage is formatted with `toFixed(2)`; Arabic view uses Arabic-Indic digits (marks, totals, percentages, counts, dates), English uses Western digits.
- The result is rendered inline from the lookup server action; there is no shareable result URL.
- Sample files are generated by `scripts/make-samples.mjs` and the `/api/samples/[class]` route rather than committed binaries.
- Seed data lives in `lib/seed.ts` (no separate SQL/seed file since there is no database).

## Project map

- `app/` — layout, public page, language switch route, sample download route, admin login + protected admin pages
- `components/` — header, language switch, lookup form, confirm button, upload form, results table, subject forms, admin forms
- `lib/` — types, constants/seeds, i18n, store (local/Blob), auth, rate limit, parser (SheetJS import validation), results calculation, sample builder, server actions (`lib/actions/`)
- `public/` — provided logos (`mainlogo.jpeg`, `wezara.jpeg`); `logo-1.svg` / `logo-2.svg` are unused placeholders
- `docs/adr/`, `GLOSSARY.md` — domain glossary and decisions
- `scripts/make-samples.mjs` — sample Excel generator
