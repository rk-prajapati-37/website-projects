# Bong-O-Rosh message form → Google Sheet

The website is static (GitHub Pages), so it has no server of its own. This Google Apps Script receives the
"At Your Service" form and saves each message as a row in a Google Sheet that you own. It is free.

Until the steps below are done, the form opens the visitor's email app instead.

## Already have the "Elementor Pro Form webhook" sheet script?

The website also works with that popular script, unchanged. It sends `e_gs_SheetName=Bong-O-Rosh Website`, so the
script creates a **Bong-O-Rosh Website** tab in that spreadsheet and saves the messages there; other tabs are not
touched, and its email notification still fires. It also sends `e_gs_order` so the columns come out as
Date, Time, Name, Phone, Email, Message, Page.

1. In that script: **Deploy → Manage deployments**, check the web app has *Who has access: Anyone*, copy its **Web app URL**.
2. Paste it into `const FORM_ENDPOINT = '';` in `bong-o-rosh/index.html`, commit and push.

The tab name can be changed with `FORM_SHEET` next to `FORM_ENDPOINT`.

## Setup with this folder's script (about 5 minutes)

1. Create a new Google Sheet, for example **Bong-O-Rosh Messages**.
2. In the sheet: **Extensions → Apps Script**. Delete the sample code and paste all of [`Code.gs`](Code.gs). Save.
3. Optional: to also get each message by email, set `NOTIFY_EMAIL` at the top of the script.
4. **Deploy → New deployment**. Click the gear next to *Select type* and choose **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, allow the permissions Google asks for, and copy the **Web app URL** (it ends in `/exec`).
6. In `bong-o-rosh/index.html`, paste that URL into `const FORM_ENDPOINT = '';`, then commit and push.

Each message becomes a row in the **Messages** tab: Time, Name, Phone, Email, Message, Page.

## Notes

- "Anyone" only means anyone can *send* a message to the script. Nobody but you can open the sheet.
- After changing `Code.gs`, use **Deploy → Manage deployments → Edit → New version** so the same URL keeps working.
- Opening the `/exec` URL in a browser shows "Bong-O-Rosh form backend is running." if the deployment works.
