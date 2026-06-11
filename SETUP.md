# 🎾 Tennis Practice Signup — Setup Guide

A static page + Google Sheet. No server, no database, free forever.

```
Player's phone ──▶ index.html (GitHub Pages) ──▶ Apps Script Web App ──▶ Google Sheet
```

Total setup time: ~20 minutes. You only need a Google account and (optionally) a free GitHub account to host the page.

---

## Step 1 — Create the Google Sheet (5 min)

1. Go to [sheets.new](https://sheets.new) and name it **Tennis Practice**.
2. Create **three tabs** with these exact names and header rows (row 1):

   **Tab `Roster`**
   | Name | Phone | Level |
   |------|-------|-------|
   | Alex Kim | 555-0101 | Intermediate |
   | Priya Shah | 555-0102 | Beginner |

   **Tab `Sessions`**
   | SessionID | Date | Time | Place | Notes | Max | Status |
   |-----------|------|------|-------|-------|-----|--------|
   | s1 | 2026-06-15 | 6:00 PM | Central Park Court 3 | Bring water | 8 | open |
   | s2 | 2026-06-18 | 7:30 AM | Lincoln HS Courts | | 8 | open |

   **Tab `Signups`** (just the header — the page fills the rest)
   | Timestamp | SessionID | Name | Status |
   |-----------|-----------|------|--------|

   > Tip: import the CSVs in this folder (`roster.csv`, `sessions.csv`, `signups.csv`) via **File ▸ Import ▸ Upload ▸ Insert new sheet**, then rename each tab.

**Rules that matter:**
- `Date` as **YYYY-MM-DD** so sessions sort correctly. `Time` is free text.
- `SessionID` must be **unique** (s1, s2, s3…). Never reuse one.
- `Status` = `open` shows the session; change to `closed` to hide it.
- `Max` is optional — leave blank for no cap.
- Phone numbers stay in the Sheet and are **never** shown on the page.

---

## Step 2 — Add the backend (5 min)

1. In the Sheet: **Extensions ▸ Apps Script**.
2. Delete the sample code, paste the entire contents of **`Code.gs`**, and Save (💾).
3. Click **Deploy ▸ New deployment**.
4. Gear icon ▸ **Web app**. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. **Deploy**, approve the permissions prompt (it's your own script).
6. Copy the **Web app URL** — it ends in `/exec`. You'll need it next.

> Whenever you change `Code.gs`, do **Deploy ▸ Manage deployments ▸ Edit ▸ Version: New version** so the URL serves the update.

---

## Step 3 — Wire up the page (2 min)

1. Open **`index.html`** and find this line near the bottom:
   ```js
   const API_URL = "PASTE_YOUR_WEB_APP_URL_HERE";
   ```
2. Replace it with your `/exec` URL from Step 2. Save.
3. Double-click `index.html` to open it locally and test: pick a name, tap **I'm in**, then check the Sheet's `Signups` tab for a new row.

---

## Step 4 — Publish the page so others can use it (5 min)

**Easiest: GitHub Pages (free)**
1. Create a free GitHub account and a new repo (e.g. `tennis-signup`).
2. Upload `index.html` (drag-and-drop in the web UI is fine).
3. Repo **Settings ▸ Pages ▸ Source: main branch ▸ /(root)** ▸ Save.
4. After a minute you'll get a link like `https://yourname.github.io/tennis-signup/`.
5. Share that link in your group chat. Done!

**Alternatives:** drag the folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or any static host.

---

## Day-to-day use

- **Add a practice:** new row in `Sessions` (unique SessionID, Status `open`).
- **Add a player:** new row in `Roster`.
- **Close signups:** set that session's `Status` to `closed`.
- **See who's coming:** look at the page, or the `Signups` tab (last row per person wins).

## Good to know
- Players pick their name from a list (no logins) — friendly-group honor system; anyone could RSVP as anyone.
- The page remembers each player's name on their own device after first pick.
- Scale is fine for 15–30 people; Apps Script free quotas are far above this.
