/**
 * Bong-O-Rosh website: message form backend (Google Apps Script).
 *
 * Saves every message sent from the website's "At Your Service" form as a new
 * row in the Google Sheet this script is attached to. Optionally emails a copy.
 * Setup steps: see README.md in this folder.
 */

const SHEET_NAME = 'Messages';

// Put an email address here to get a copy of every message, e.g. 'connect@bongorosh.com'.
// Leave it empty to only save messages in the sheet.
const NOTIFY_EMAIL = '';

function doPost(e) {
  const p = (e && e.parameter) || {};
  // The website sends Title-case names (Name, Phone...); accept lower-case too.
  const get = key => p[key] || p[key.toLowerCase()];
  const row = [
    new Date(),
    clean_(get('Name'), 100),
    clean_(get('Phone'), 30),
    clean_(get('Email'), 120),
    clean_(get('Message'), 2000),
    clean_(get('Page'), 300),
  ];

  // Skip empty submissions (name and message are required on the website).
  if (!row[1] || !row[4]) return json_({ ok: false, error: 'missing fields' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet_(clean_(p.e_gs_SheetName, 80) || SHEET_NAME).appendRow(row);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    const mail = {
      to: NOTIFY_EMAIL,
      subject: 'New website message from ' + row[1],
      body: 'Name: ' + row[1] + '\nPhone: ' + row[2] + '\nEmail: ' + row[3] + '\n\n' + row[4],
    };
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row[3])) mail.replyTo = row[3];
    MailApp.sendEmail(mail);
  }

  return json_({ ok: true });
}

// Opening the web app URL in a browser shows this, which is a quick way to check the deployment.
function doGet() {
  return ContentService.createTextOutput('Bong-O-Rosh form backend is running.');
}

function getSheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(['Time', 'Name', 'Phone', 'Email', 'Message', 'Page']);
    sheet.setFrozenRows(1);
    sheet.getRange('A1:F1').setFontWeight('bold');
  }
  return sheet;
}

// Trim, cap the length, and stop text that starts with = + - @ from running as a spreadsheet formula.
function clean_(value, maxLength) {
  const text = String(value || '').trim().slice(0, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
