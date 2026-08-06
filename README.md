# English Game — Gamified English Learning (A1 → C2)

A gamified CEFR-aligned English learning app: Duolingo-style stage map,
3D-flip flashcards backed by a real 9,940-word vocabulary bank, and
AI-style speaking/shadowing practice with real-time pronunciation scoring —
built with React (Vite), Tailwind CSS v4, Firebase, Zustand, Framer Motion,
and the Web Speech API.

## ✅ Roadmap status

| Step | Description | Status |
|---|---|---|
| 1 | Project setup, Tailwind theme, Firebase config helpers | Done |
| 2 | Google Auth component + persisted user state | Done |
| 3 | Gamified Stage Map (A1–C2, lock/unlock mechanics) | Done |
| 4 | Interactive 3D Flashcard component + audio | Done |
| 5 | Voice Shadowing + real-time speech scoring | Done |
| 6 | Firestore sync for progress / XP / streak | Done |
| 7 | Real vocabulary dataset wired into flashcards, deduplicated | Done |
| 8 | GitHub Pages deployment (Actions workflow + manual option) | Done |

## 1. Quick start (Demo Mode — no Firebase needed)

The app **runs immediately without any backend setup**. If no Firebase keys
are present, it automatically falls back to a local **Demo Mode**: signing
in creates a local demo profile and all progress is kept in memory for the
session.

```bash
npm install
npm run dev
```

Open http://localhost:5173, click **Continue with Google** (creates the demo
profile), and explore the stage map, flashcards, and shadowing exercises.

> **Browser note:** Speech Recognition (mic input) works best in Chrome/Edge
> on desktop or Android. SpeechSynthesis (audio playback) is broadly
> supported. Unsupported browsers degrade gracefully.

## 2. Deploying to GitHub Pages

The app is pre-configured for GitHub Pages: relative asset paths
(`base: './'` in `vite.config.js`) and `HashRouter` (so deep links like
`#/lesson/A1/a1-lesson-1` work without any server-side rewrite rules, which
static GitHub Pages hosting doesn't support).

### Option A — Automatic (GitHub Actions, recommended)

1. Push this project to a new GitHub repository.
2. In the repo, go to **Settings → Pages → Build and deployment → Source**
   and select **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).
   `.github/workflows/deploy.yml` builds the app and publishes `dist/` —
   no extra configuration needed, it just works for any repo name.
4. Your site goes live at `https://<username>.github.io/<repo-name>/`.

### Option B — Manual (`gh-pages` branch)

```bash
npm install
npm run deploy
```

This runs `predeploy` (build) then pushes `dist/` to a `gh-pages` branch via
the `gh-pages` package. Then enable **Settings → Pages → Source: Deploy from
a branch → gh-pages**.

## 3. Connecting real Firebase (production mode)

1. Create a project at https://console.firebase.google.com
2. **Authentication** → Sign-in method → enable **Google**.
3. **Firestore Database** → Create database (start in production mode).
4. Project Settings → General → "Your apps" → Add a Web app → copy the config.
5. Copy `.env.example` to `.env.local` and fill in the six `VITE_FIREBASE_*`
   values from step 4.
6. Restart `npm run dev` — the app detects the config automatically and
   switches out of Demo Mode into real Google Sign-In + Firestore sync.
7. **For GitHub Pages deployments**, add the same six values as repository
   secrets and reference them in the workflow's `env:` block (or bake them
   into a committed `.env.production` if the project is not public-sensitive —
   Firebase web config values are not secret keys, they're safe to expose
   client-side, unlike a server API key).
8. Deploy the included security rules:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init firestore   # point it at firestore.rules
   firebase deploy --only firestore:rules
   ```

## 4. Vocabulary dataset

Flashcard content comes from a cleaned, deduplicated vocabulary bank
(originally 10,834 entries), processed as follows:

| Step | Count |
|---|---|
| Raw entries | 10,834 |
| Malformed rows dropped (CSV comma-shift errors in source data) | 7 |
| Exact duplicates removed (same word + CEFR level + part of speech) | 887 |
| **Final unique entries used** | **9,940** |
| Words with multiple legitimate senses kept (e.g. "yield" as noun vs verb) | 797 |

Duplicate handling: an entry was only considered a true duplicate — and
removed — if it repeated the **same word, same CEFR level, and same part of
speech**. Words that recur with a different part of speech, CEFR level, or
category (e.g. "afford" appearing in both *Economy & Finance* and *Money &
Commerce*) were intentionally kept, since these represent distinct senses or
learning contexts, not redundant data.

These 9,940 entries were then chunked into the **140 required lessons**
(A1:20, A2:20, B1:30, B2:30, C1:20, C2:20), grouped by the dataset's 17
built-in categories (Business, Policy & Governance, Food & Drink, Body Parts
& Health, etc.), rotating category-by-category so each level gets thematic
variety. Each lesson holds 6–8 words (fewer for C2, where the source data
only had 120 valid entries). The generation script lives at the bottom of
this README's companion note — see **"Regenerating the curriculum"** below.

Each flashcard now also surfaces real IPA pronunciation, a synonym/antonym
pair, and Lao + Thai translations wherever the source data provided them.

### Regenerating the curriculum

The generated dataset lives at `public/data/curriculum.json` (fetched at
runtime, not bundled into the JS). To regenerate it from an updated source
JSON, adapt and re-run the Python chunking script (grouping by
`cefrLevel` → `category`, deduplicating on `(word, cefrLevel, partOfSpeech)`,
and slicing into lesson-sized chunks) and overwrite that file. The app picks
up any well-formed `curriculum.json` with the same shape automatically.

## 5. Architecture

```
src/
  firebase/
    config.js        # Firebase init (Auth + Firestore), demo-mode detection
    auth.js           # signInWithGoogle / signOut / onAuthStateChanged wrapper
    users.js           # users/{userId} reads/writes (profile, XP, streak)
    progress.js        # user_progress/{userId}/lessons/{lessonId}
    curriculum.js       # curriculum/{levelId}/lessons/{lessonId} (+ local fallback)
  data/
    curriculum.js       # CEFR level metadata + fetch/cache for curriculum.json
  store/
    useStore.js          # Zustand: auth state, progress, XP, lock/unlock logic
  components/
    Auth/GoogleSignIn.jsx
    Layout/Navbar.jsx           # XP, streak, CEFR badge, avatar, sign-out
    StageMap/
      StageMap.jsx               # Winding path renderer per CEFR level
      LevelBanner.jsx             # Progress bar + lock state per level
      LessonNode.jsx               # Individual node: locked/unlocked/completed + stars
    Flashcard/
      Flashcard.jsx                 # 3D flip card: word, IPA, definition, synonym/antonym, Lao/Thai
      FlashcardEngine.jsx            # Deck queue + "review" re-queueing
    Shadowing/
      MicButton.jsx                   # SpeechRecognition wrapper
      ShadowingStage.jsx                # Listen → speak → score → next phrase
      LessonComplete.jsx                 # XP/star reward screen + confetti
  pages/
    Dashboard.jsx                         # Stage map screen
    LessonPage.jsx                         # Orchestrates flashcards → shadowing → complete
  utils/
    speechUtils.js                          # SpeechSynthesis + SpeechRecognition helpers
    scoring.js                               # Word-level Levenshtein accuracy scoring
public/
  data/curriculum.json                        # Generated 140-lesson vocabulary dataset (~410KB)
```

### Data model (Firestore)

- `users/{userId}` → `uid, displayName, email, photoURL, currentCEFR, totalXP, streakCount, completedLessons`
- `user_progress/{userId}/lessons/{lessonId}` → `isCompleted, score, stars, completedAt`
- `curriculum/{levelId}/lessons/{lessonId}` → `title, category, cefrLevel, wordsList[], shadowingPhrases[]`

### Progression logic

- A level unlocks once the previous level's `currentCEFR` has been reached.
- Within a level, lesson *N* unlocks once lesson *N-1* is marked `isCompleted`.
- Completing a lesson awards `20 XP` + `10 XP per star` (0–3 stars based on
  average shadowing accuracy: ≥90% → 3★, ≥70% → 2★, >0% → 1★).
- Once every lesson in a level is completed, `maybeAdvanceLevel()` bumps
  `currentCEFR` to the next level.

### Speech scoring algorithm

`src/utils/scoring.js` normalizes both the target phrase and the spoken
transcript (lowercase, strip punctuation), computes a word-level Levenshtein
edit distance, and blends it with a token-overlap ratio to produce a 0–100
score. Tiers: **green ≥ 80%**, **yellow 50–79%**, **red < 50%** — all
scoring runs client-side against the browser's SpeechRecognition transcript,
no external API calls required.

## 6. Next steps / production hardening ideas

- Add a placement test to let advanced users skip directly to a higher CEFR
  level instead of always starting at A1.
- Add real illustration/photo assets instead of the flashcard image
  placeholder (`wordsList[].imagePlaceholder`).
- Add Firebase Cloud Functions to validate XP/score writes server-side
  instead of trusting the client (current rules only check ownership, not
  value correctness — fine for a v1/test deployment, worth hardening before
  public launch).
- Add unit tests for `scoreSpokenPhrase` / `scoreToStars` (pure functions,
  easy to test in isolation).
- C2 currently has only 120 usable source words (vs. ~500+ for other
  levels) — worth sourcing more advanced vocabulary if you want fuller
  variety at the top of the curriculum.
