# Bong-O-Rosh message form → Google Sheet

The website is static (GitHub Pages), so it has no server of its own. This Google Apps Script receives the
"At Your Service" form and saves each message as a row in a **Bong-O-Rosh Website** tab of a Google Sheet you own,
and can email you a copy. It is free.

Until the steps below are done, the form opens the visitor's email app instead.

## Setup (about 5 minutes)

1. Go to <https://script.google.com> → **New project**. Name it, for example, *Bong-O-Rosh form*.
2. Delete the sample code and paste all of [`Code.gs`](Code.gs). At the top, fill in:
   - `SPREADSHEET_ID`: the long ID from your sheet's link, `docs.google.com/spreadsheets/d/<ID>/edit`
   - `NOTIFY_EMAIL`: where the copy of each message should go (empty = your Google account), or `SEND_EMAIL = false`
3. Save, then **Deploy → New deployment**. Click the gear next to *Select type* and choose **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, allow the permissions Google asks for, and copy the **Web app URL** (it ends in `/exec`).
5. In `bong-o-rosh/index.html`, paste that URL into `const FORM_ENDPOINT = '';`, then commit and push.

The **Bong-O-Rosh Website** tab is created on the first message, with columns Time, Name, Phone, Email, Message, Page.
Other tabs in the spreadsheet are never touched.

The spreadsheet ID and email are left empty in this public repo on purpose; fill them in only inside Apps Script.

## Why not reuse an existing "Elementor Pro Form webhook" script?

That script takes the tab name, column order and excluded columns from whoever sends the request. Elementor calls it
from the WordPress server, so its URL stays private. A static site has to put the URL in its public page code, and then
anyone could create tabs, rewrite the header row of other tabs (shifting their data into the wrong columns) and trigger
an email per request. This script only ever appends to its one tab and accepts at most `MAX_PER_HOUR` messages an hour.

## Notes

- "Anyone" only means anyone can *send* a message to the script. Nobody but you can open the sheet.
- After changing the script, use **Deploy → Manage deployments → Edit → Version: New version** so the URL stays the same.
- Opening the `/exec` URL in a browser shows "Bong-O-Rosh form backend is running." if the deployment works.
