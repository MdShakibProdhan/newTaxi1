# Taxi School Finland — Offline Clone (`edu.taxischoolfinland.fi`)

This folder contains a complete, self-contained offline clone of the `Taksinkuljettajakurssi` (`koeharjoittelu`) web application and all course materials.

## Running the Cloned Website Locally

Start the local server:

```bash
./start.sh
# or without auto-opening browser:
python3 serve.py --port 8088
```

Then open: `http://127.0.0.1:8088/harjoittelu/koeharjoittelu`

Everything runs locally with zero internet dependency:
- Full interactive topic practice (all 368 questions across 5 topics)
- Timed 60-question mock exam (45 minutes, official per-topic pass thresholds)
- Study materials & dictionary (`Itseopiskelumateriaali` & `Sanakirja`)
- Language switcher (`EN` / `FI` / `SV`) and English glosses
- All 31 question diagrams (`/course-assets/koeharjoittelu/*.svg`), banner, logo, and fonts
- Progress saved automatically in your browser `localStorage` (with no expiry limit)

## Standalone Materials (`materials/`)

- `materials/01_study_material/` — 6 self-study material pages (FI & SV)
- `materials/02_dictionary/` — 6 vocabulary/abbreviation reference pages
- `materials/03_questions/` — All 368 questions with options, correct answers, and explanations in FI, EN, and SV
- `data/course-data.json` — Complete structured JSON database
