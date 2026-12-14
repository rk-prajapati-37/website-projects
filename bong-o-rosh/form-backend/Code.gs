/**
 * Bong-O-Rosh website: message form backend (Google Apps Script).
 *
 * Saves every message from the website's "At Your Service" form as a new row in ONE tab
 * ("Bong-O-Rosh Website") of a Google Sheet, and can email the script owner a copy.
 * It never writes anywhere else and ignores any tab/column settings sent with a request,
 * so its URL can sit in the public website without putting the rest of the spreadsheet at risk.
 * Setup steps: README.md in this folder.
 */

// The spreadsheet to save into: the long ID in its link, docs.google.com/spreadsheets/d/<ID>/edit
// Leave empty only if this script was opened from that sheet itself (Extensions → Apps Script).
const SPREADSHEET_ID = '';

// The tab the messages go in. It is created, with a header row, on the first message.
const SHEET_NAME = 'Bong-O-Rosh Website';

// Email a copy of every message? true / false
const SEND_EMAIL = true;
// Where to send it. Empty = the Google account that deployed this script.
const NOTIFY_EMAIL = '';

// Spam guard: at most this many messages are accepted per hour.
const MAX_PER_HOUR = 30;

function doPost(e) {
  const p = (e && e.parameter) || {};
  // The website sends Title-case names (Name, Phone...); accept lower-case too.
  const get = key => trim_(p[key] || p[key.toLowerCase()], key === 'Message' ? 2000 : 150);
  const msg = { name: get('Name'), phone: get('Phone'), email: get('Email'), message: get('Message'), page: get('Page') };

  // Name and message are required on the website; anything without them is not a real message.
  if (!msg.name || !msg.message) return json_({ ok: false, error: 'missing fields' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!underHourlyCap_()) return json_({ ok: false, error: 'too many messages, try later' });
    getSheet_().appendRow([
      new Date(),
      cell_(msg.name),
      msg.phone ? "'" + msg.phone : '', // keep as text: no lost leading 0, no "+91" read as a formula
      cell_(msg.email),
      cell_(msg.message),
      cell_(msg.page),
    ]);
  } finally {
    lock.releaseLock();
  }

  if (SEND_EMAIL) {
    const mail = {
      to: NOTIFY_EMAIL || Session.getEffectiveUser().getEmail(),
      subject: 'New Bong-O-Rosh website message from ' + msg.name,
      body: 'Name: ' + msg.name + '\nPhone: ' + msg.phone + '\nEmail: ' + msg.email + '\n\n' + msg.message +
        '\n\nSaved in the "' + SHEET_NAME + '" tab of your Google Sheet.',
    };
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(msg.email)) mail.replyTo = msg.email;
    MailApp.sendEmail(mail);
  }

  return json_({ ok: true });
}

// Opening the web app URL in a browser shows this, which is a quick way to check the deployment.
function doGet() {
  return ContentService.createTextOutput('Bong-O-Rosh form backend is running.');
}

function getSheet_() {
  const ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['Time', 'Name', 'Phone', 'Email', 'Message', 'Page']);
    sheet.setFrozenRows(1);
    sheet.getRange('A1:F1').setFontWeight('bold');
  }
  return sheet;
}

// Counts messages in the current hour; false once MAX_PER_HOUR is reached. Call inside the lock.
function underHourlyCap_() {
  const cache = CacheService.getScriptCache();
  const key = 'count-' + Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHH');
  const count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), 3600);
  return count <= MAX_PER_HOUR;
}

function trim_(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength);
}

// Stop text that starts with = + - @ from running as a spreadsheet formula.
function cell_(text) {
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
