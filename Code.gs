/**
 * Tennis Practice Signup — Google Apps Script backend
 *
 * This script is "container-bound": create it from inside your Google Sheet via
 * Extensions ▸ Apps Script, paste this file in, then Deploy ▸ New deployment ▸
 * Web app (Execute as: Me, Who has access: Anyone).
 *
 * Expected tabs (exact names, header row in row 1):
 *   Roster:   Name | Phone | Level
 *   Sessions: SessionID | Date | Time | Place | Notes | Max | Status
 *   Signups:  Timestamp | SessionID | Name | Status     (this tab is auto-filled)
 *
 * Notes:
 *  - Date entered as YYYY-MM-DD sorts correctly. Time is free text, e.g. "6:00 PM".
 *  - Session Status "open" shows on the page; anything else (e.g. "closed") hides it.
 *  - Phone numbers are NEVER sent to the public page.
 */

function doGet(e) {
  return json(getState());
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.action === 'rsvp') {
      rsvp(body.sessionId, body.name, body.status);
      return json({ ok: true, state: getState() });
    }
    return json({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/* ---------- core ---------- */

function getState() {
  var roster = readSheet('Roster');     // [{Name, Phone, Level}]
  var sessions = readSheet('Sessions'); // [{SessionID, Date, Time, Place, Notes, Max, Status}]
  var signups = readSheet('Signups');   // [{Timestamp, SessionID, Name, Status}]

  // Roster for the page (no phone numbers exposed).
  var levelByName = {};
  var rosterOut = roster
    .filter(function (r) { return String(r.Name).trim() !== ''; })
    .map(function (r) {
      levelByName[String(r.Name).trim()] = String(r.Level || '');
      return { name: String(r.Name).trim(), level: String(r.Level || '') };
    });

  // Current RSVP per (session, name): last row wins.
  var current = {}; // key "sessionId||name" -> status
  signups.forEach(function (s) {
    var key = String(s.SessionID).trim() + '||' + String(s.Name).trim();
    current[key] = String(s.Status || '').trim().toLowerCase();
  });

  var sessionsOut = sessions
    .filter(function (s) {
      return String(s.SessionID).trim() !== '' &&
             String(s.Status || 'open').trim().toLowerCase() === 'open';
    })
    .map(function (s) {
      var id = String(s.SessionID).trim();
      var attendees = [];
      rosterOut.forEach(function (p) {
        if (current[id + '||' + p.name] === 'in') {
          attendees.push({ name: p.name, level: levelByName[p.name] || '' });
        }
      });
      return {
        id: id,
        date: String(s.Date || ''),
        time: String(s.Time || ''),
        place: String(s.Place || ''),
        notes: String(s.Notes || ''),
        max: s.Max === '' || s.Max == null ? null : Number(s.Max),
        attendees: attendees
      };
    })
    .sort(function (a, b) {
      return (a.date + a.time).localeCompare(b.date + b.time);
    });

  return { ok: true, roster: rosterOut, sessions: sessionsOut };
}

function rsvp(sessionId, name, status) {
  sessionId = String(sessionId || '').trim();
  name = String(name || '').trim();
  status = String(status || '').trim().toLowerCase();
  if (!sessionId || !name) throw new Error('Missing sessionId or name');
  if (status !== 'in' && status !== 'out') throw new Error('Status must be in/out');

  var sh = sheet('Signups');
  sh.appendRow([new Date(), sessionId, name, status]);
}

/* ---------- helpers ---------- */

function sheet(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('Missing tab: ' + name);
  return sh;
}

function readSheet(name) {
  var values = sheet(name).getDataRange().getDisplayValues();
  if (values.length < 2) return [];
  var headers = values[0].map(function (h) { return String(h).trim(); });
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) obj[headers[c]] = values[i][c];
    rows.push(obj);
  }
  return rows;
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
