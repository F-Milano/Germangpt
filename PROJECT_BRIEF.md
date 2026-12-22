# GermanGPT v3

Build a minimalist mobile audio player for hands-free listening, shadowing, repetition and active recall while walking with headphones. Begin with English and German. Allow new language codes and voices later. Use semantic HTML, CSS, vanilla JS, browser speech synthesis, LocalStorage and static GitHub Pages hosting. No backend, accounts or paid APIs.

## Content

The [private Google Sheet](https://docs.google.com/spreadsheets/d/1eSukdt2roIrkz-V9CZrH05gh7zHN9GPedYyq91p1xEE/edit) is the intended master. Publish a validated JSON snapshot independent of sheet access. Start with 30 B1/B2 sentences across Work and Home. Preserve unique IDs indefinitely, including through edits and reordering. Share family IDs across contexts with the same linguistic structure. Each row includes German, English translation, level, topic, subtopic, grammar structure, vocabulary category, target vocabulary, chunk or expression, communicative function and register.

## Screens and behavior

- Configure source and target languages, session type and duration. Offer only three linguistic filters, each defaulting to All — Level (CEFR), Topic and Grammar construction.
- Player provides play/pause, previous/next, automatic progression and progress. Keep the visual style close to a music player.
- Settings control speech speed, proportional speaking pauses, target visibility and translation visibility independently.

Exactly two protocols apply. German is the default target and English the source.

1. Acquisition selects unseen sentences. Play German → English → German continuously with no scheduled pauses, including between sentences. Optionally show German throughout.
2. Consolidation selects all encountered sentences or filters to unknown, known or unassessed. Play English → recall pause → German → speaking pause. Hide German until its audio starts. Offer optional “I know it” and “I don't know it” after the sequence. Continue automatically without input.

Use a black-and-white interface. Retain the remaining linguistic metadata in the database.

Keep personal records separate in LocalStorage by sentence ID with exposure count, last practice date and nullable known flag. Missing means unseen. True means known, false unknown, null encountered without assessment. Each assessment replaces the previous one.

## Scope and status

Test the prototype before expanding the corpus. Investigate mobile background speech and prioritize uninterrupted practice. Exclude recording, recognition, pronunciation scoring, unseen production tasks, open-ended questions, conversational AI, gamification, numeric ratings, intermediate difficulty ratings, registration and complex spaced repetition.

The first prototype uses the repository starter dataset. Live spreadsheet integration and physical device playback remain unverified. Keep this brief current as decisions change.
