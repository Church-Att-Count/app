OFFLINE ATTENDANCE APP: SETUP
==============================

Your original Apps Script project is NOT replaced. It keeps working as it does today.
These files are a second, hosted copy of your two pages that can open with no signal.

FILES IN THIS FOLDER
  index.html               counter page (your Index, plus 8 lines in <head>)
  supervisor.html          supervisor page (your Supervisor, plus 8 lines in <head>)
  leadership.html          Leadership View: leaders' own PINs (view only, view and print, or locks only)
  check.html               Check my phone (is this phone ready to count offline?)
  poster.html, qr.js       printable poster with QR codes
  desk.html                Surveillance desk: blank report and blank cluster cards only, with its own code
  config.js                the ONLY file you edit: paste your /exec link
  gs-shim.js               makes the pages talk to Apps Script and remember the last data
  sw.js                    keeps the pages on the phone for offline use
  manifest*.json, icon-*   so the app can be added to the home screen

NOTE  Every screen shows "App version N" at the bottom. A green bar says when a newer version is ready.

STEP 0  Safety copy (2 minutes)
  Google Sheet > File > Make a copy. Keep it. Then nothing below can cost you your code.

STEP 1  Add doPost to Code.gs
  Open Code-addition.gs, copy everything, paste it at the very BOTTOM of Code.gs. Save.

STEP 2  Publish the change (same link, same settings)
  Deploy > Manage deployments > pencil icon on your existing Web app > Version: New version > Deploy.
  Do not create a "New deployment". Leave "Execute as" and "Who has access" as they are,
  EXCEPT: "Who has access" must be "Anyone" (not "Anyone with a Google account"),
  otherwise phones outside the Google page cannot reach it. Copy the Web app URL (ends with /exec).

STEP 3  Put your link in config.js
  Open config.js, replace PASTE_YOUR_EXEC_LINK_HERE with the /exec link. Keep the quotes.

STEP 4  Host the folder (free, https)
  Upload every file in this folder to GitHub Pages, Netlify or Cloudflare Pages.
  Keep all files together in the same folder. The page address will then be
  https://YOUR-SITE/index.html (counters) and https://YOUR-SITE/supervisor.html (supervisor).

STEP 5  Each phone opens the link ONCE with signal
  Wait for the page to load fully, then Add to Home Screen / Install.
  After that it opens with no signal.

STEP 6  Test before a real Sunday (use the Practice programme)
  1. Open the app with signal, choose a cluster, then switch on airplane mode.
  2. Close and reopen the app: it should still open.
  3. Count and Submit: an orange "waiting for a signal" bar appears.
  4. Switch signal back on: the numbers reach the sheet by themselves.

GOOD TO KNOW
  - Phones have a fresh memory on the new address: counters type their name/phone/"My clusters" once more.
    Before switching a counter over, make sure the old app shows no orange "waiting" bar.
  - Offline, counters can open, count, submit and move between clusters. Supervisors see the last loaded
    figures and can print the report, but new counts, messages, locks and Final need a signal.
  - If a supervisor locks a session while a counter is offline, that counter's late submission is refused
    when it reaches the server (same rule as before).
  - On iPhone, Safari can clear stored data after about 7 days without opening the app.
  - Updating later: replace the changed file on your host and open the app once with signal.

VERSION 21 MAP UPDATE
  On a phone, drag the hall to rotate at the overview. Pinch to zoom and move together. After zooming, drag with one finger to pan. Tap a section to see its counts.
  Honour and Choir now face inward toward the altar in hall3d.js. sw.js uses a fresh static cache version (att-v21) so installed copies can pick up the update.

