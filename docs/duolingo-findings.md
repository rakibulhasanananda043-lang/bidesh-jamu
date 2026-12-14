# What we learned from Duolingo, and how Bidesh Jamu uses it

Studied on 14 Dec 2026 with REA (`capture_browser_scenario`, Chromium 158), driving duolingo.com's
public pages without an account. We studied the flow and patterns only; no Duolingo code, art,
mascot, colours or text are reused.

## Observed (REA evidence)

| # | What we saw | Evidence |
|---|---|---|
| 1 | Landing page has one promise line, **one primary button** ("Get started") and one secondary ("I already have an account"). Below it: short feature blocks (free/fun/effective, backed by science, stay motivated, personalized). | `ev_40f4b3fa…` step 1 accessibility |
| 2 | "Get started" goes straight into questions at `/register`. **No account is asked for first.** | `ev_506d9f3e…` step 2 → `/register` |
| 3 | First question, "I want to learn…": big option cards, each with an icon and **social proof** ("41.8M learners"). | `ev_506d9f3e…` final accessibility |
| 4 | Second question, "What language do you speak?". After picking বাংলা, the **whole interface switched to Bangla**. | `ev_427a2dde…`, `ev_a926199a…` |
| 5 | Each later screen has a **back button + progress bar** at the top, **one question**, a radio list of icon options, and a **Continue button that is disabled until you choose**. | `ev_a926199a…` step 5 (`button "চালিয়ে যান" [disabled]`, `progressbar`) |
| 6 | Steps are addressable (`/welcome?welcomeStep=hdyhau`), so each question is its own small screen. | `ev_a926199a…` step 5 URL |

## Not observed (behind sign-up)

A fifth REA run that tried to click through further onboarding screens hung until the client's
30-minute deadline, so later screens were not recorded. We did not create an account, so the
learning path, lessons, XP, streaks, hearts and leagues were **not** observed. Those parts of the
design below come from Duolingo's publicly known product, not from this capture.

## Rules we took for Bidesh Jamu

1. **Value before sign-up.** No login at all. Progress is saved in the browser.
2. **One question per screen** in onboarding, with back + progress bar, and Continue disabled until chosen.
3. **Social proof with real numbers.** Country cards show our own counts ("88 universities · 227 scholarships").
4. **Placement check ("jump ahead").** Students who know the basics take a 3-question check and skip Stage 1.
5. **A path with one obvious next step**, stages with a guidebook, and locked steps ahead.
6. **Bite-size lessons → instant feedback → celebration**, with XP and a weekly goal.
7. **Lessons built from the data** (deadlines, IELTS bars, full rides in *your* countries) so facts stick.

## Deliberately different

- **No streaks or hearts.** Applying takes months; losing a streak adds stress. We use a weekly goal and live deadline countdowns.
- **Explore mode** sits next to the path, so a student who needs one fact never has to play a lesson.
- **Every fact links to its official source** and shows when it was last checked.
