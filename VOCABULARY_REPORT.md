# Vocabulary Import Report — 10794_Vocabulary_Pronun.json

## Summary

| Metric | Count |
|---|---|
| Raw entries in uploaded file | 10,834 |
| Malformed rows dropped | 7 |
| Exact duplicates removed | 887 |
| **Final unique entries used in the app** | **9,940** |
| Words with multiple legitimate senses (kept) | 797 |

## 1. Malformed rows (7 dropped)

Seven entries had a source-data bug: their `definition` field contained an
unescaped comma (e.g. `"The number 1,000,000"`, `"A small, stylish shop"`),
which shifted every field after it by one or two positions when the original
CSV was converted to JSON. As a result their `cefrLevel` field held garbage
like `"000"` or `"Noun"` instead of a real CEFR level. These 7 rows
(`million`, `conservation`, `livestock`, `boutique`, `cay`, `desert`,
`fjord`) were excluded rather than guessed at, since reconstructing the
correct field alignment isn't reliable — recommend re-exporting those 7
source rows with proper comma escaping if you want them included later.

## 2. Duplicate detection

Duplicates were checked at the **word level**, but a strict word-only check
would have deleted legitimate content — many words appear more than once on
purpose because they have distinct meanings, parts of speech, or CEFR
levels (e.g. **"yield"** appears as a B2 verb in a Business context, a B1
noun meaning "harvest amount," and a B1 verb about crops).

**Duplicate rule applied:** an entry was removed only if it repeated the
exact same `(word, cefrLevel, partOfSpeech)` combination as an earlier
entry — meaning the same word, same difficulty level, and same grammatical
role. This caught genuinely redundant rows (e.g. "afford" appearing 3 times
as an A2 verb with near-identical definitions) while preserving words that
carry distinct meanings across categories or levels.

- **887 exact duplicates removed** this way.
- **797 words still appear more than once** in the final dataset — these
  are intentional (different sense, different CEFR level, or different
  part of speech) and were kept as separate flashcards.

## 3. Final CEFR distribution (after cleaning)

| Level | Unique words available | Lessons generated | Words used |
|---|---|---|---|
| A1 | 915 | 20 | 160 |
| A2 | 1,637 | 20 | 160 |
| B1 | 1,546 | 30 | 240 |
| B2 | 3,105 | 30 | 240 |
| C1 | 2,617 | 20 | 160 |
| C2 | 120 | 20 | 120 |

C2 is the one level where the source data is thin (only 120 valid words
after cleaning vs. hundreds for every other level), so C2 lessons use 6
words each instead of 8, and the word pool wraps around (reused) to fill
out all 20 lessons. If you can source more advanced/C2-level vocabulary
later, that's the level to prioritize expanding.

## 4. How lessons were built

The 9,940 clean words were grouped by their `category` field (17 categories
in the source data: Business & Governance, Food & Drink, Body Parts &
Health, Economy & Finance, etc.) and then, within each CEFR level, chunked
into lessons by rotating through categories in size order — so every level
gets thematic variety across its lessons instead of 20 lessons all being
about the same topic.

Each flashcard carries: word, IPA pronunciation, definition, example
sentence, part of speech, synonym, antonym, and — where available — Lao and
Thai translations, all pulled directly from your source file.
