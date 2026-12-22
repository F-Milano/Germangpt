# GermanGPT v3

## Publishing

Push changes to the six player files on main to request a website sync. The website workflow copies the latest main version to /germangpt/ and requests a Pages build. Documentation and tool changes skip deployment. There is no polling.

The app repository needs an Actions secret named WEBSITE_ACTIONS_TOKEN containing a fine-grained GitHub token scoped to F-Milano/francescomilano-website with Actions read and write. Renew it before expiry. Never commit the token. To publish manually without the secret, run [Sync GermanGPT](https://github.com/F-Milano/francescomilano-website/actions/workflows/germangpt.yml) on main in the website repository.

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the player](http://127.0.0.1:8000/). Use an HTTP server so modules and JSON load. For GitHub Pages publish the repository root. Anyone with site access can read the published sentences. Keep private notes and credentials out of the repository.

## Private spreadsheet workflow

1. Keep the [master sheet](https://docs.google.com/spreadsheets/d/1eSukdt2roIrkz-V9CZrH05gh7zHN9GPedYyq91p1xEE/edit) restricted. If starting empty, use File → Import → Upload with [starter.csv](data/starter.csv), insert a new sheet and rename the new tab Sentences. For existing data reconcile the headers and IDs first. Never overwrite an existing tab or reuse retired IDs.
2. Edit the master. Each translation pair needs a permanent ID. Reuse family across related structures. The starter has 15 families, each pairing Work with Home.
3. Simplest export path is File → Download → CSV on that tab. Run `python tools/export.py "path/to/download.csv"`. It validates required columns, values and IDs before writing data/sentences.json.
4. Alternatively, in Extensions → Apps Script add [Sheet.gs](tools/Sheet.gs) to the bound project, save and run exportSentences. Review authorization for the current spreadsheet only. Stop if broader file access appears. Return to the sheet and download the JSON from the dialog. Replace data/sentences.json. This script reads the Sentences tab locally within Sheets and grants no assistant access. See [Google authorization scopes](https://developers.google.com/apps-script/guides/services/authorization).
5. Review the JSON diff, test and publish. The CSV is a bootstrap fixture. Running the exporter on it again will replace newer content.

## Architecture and decisions

- index.html and styles.css define three responsive views. js/app.js loads JSON, builds filters, manages the queue and renders playback. Extend the language map and translation columns together with both exporters. Currently both directions share sentence progress.
- js/session.js defines eligibility, exposure updates, protocol order and cancellable speech/timers. Timed sessions finish the current sentence at the time limit or stop when matches run out. Pause restarts the current step on resume. Speaking and recall pauses scale with the preceding utterance. Assessment lasts four seconds and can be paused.
- js/progress.js saves one record per sentence per browser origin. A completed first target utterance counts once per visit. Clearing site data clears progress. Settings last until reload.

## Verification

Run `python tools/test.py` with Edge on Windows or pass a Chromium executable path. The temporary profile uses simulated speech and timers to check filtering, both protocols, cancellation, navigation, reveal timing, automatic progression and stored assessments.

For real audio, test both languages and rates with headphones. Check pause, skip, switching apps and locking the screen on iOS Safari and Android Chrome. Voice availability and offline behavior depend on device and voice. Keep the page visible and the screen awake. [Frozen pages suspend timers](https://developer.chrome.com/docs/web-platform/page-lifecycle-api), so the next utterance may never be scheduled until foregrounded. A speech error or 60-second timeout pauses playback for retry. Background continuity is unverified.

See [project brief](PROJECT_BRIEF.md).
