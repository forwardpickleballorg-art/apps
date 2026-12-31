/**
 * St. Gabriel Pickleball Coaching Clinic — Google Sheets Live Sync
 *
 * Setup (2 minutes):
 * 1. Open a new Google Sheet (e.g. "St. Gabriel Clinic Registrations").
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any sample code, paste this entire file, and click Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize access, and copy the Web App URL (.../exec).
 * 6. Paste that URL into Coach Mode -> Google Sheet Sync (or send it to be saved in clinic/index.html).
 */

const SHEET_NAME = "Registrations";
const HEADERS = [
  "Reg ID", "Updated", "Date", "Time", "Topic",
  "Player Name", "Gmail", "Phone", "Players",
  "Level", "Status", "Paid", "Notes"
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function rowFromReg_(r) {
  return [
    r.id || "",
    new Date().toISOString(),
    r.date || "",
    r.time || "",
    r.topic || "",
    r.name || "",
    r.email || "",
    r.phone || "",
    Number(r.players) || 1,
    r.level || "",
    r.status || (r.waitlist ? "Waitlist" : "Confirmed"),
    r.paid ? "Paid" : "Unpaid",
    r.notes || ""
  ];
}

function findRowById_(sheet, regId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(regId)) return i + 2;
  }
  return -1;
}

function upsertReg_(sheet, reg) {
  const rowVals = rowFromReg_(reg);
  const existingRow = findRowById_(sheet, reg.id);
  if (existingRow > 0) {
    sheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([rowVals]);
  } else {
    sheet.appendRow(rowVals);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const sheet = getSheet_();

    if (payload.action === "upsert" && payload.reg) {
      upsertReg_(sheet, payload.reg);
    } else if (payload.action === "cancel" && payload.id) {
      const existingRow = findRowById_(sheet, payload.id);
      if (existingRow > 0) {
        sheet.getRange(existingRow, 2).setValue(new Date().toISOString());
        sheet.getRange(existingRow, 11).setValue("Cancelled");
      }
    } else if (payload.action === "syncAll" && Array.isArray(payload.regs)) {
      payload.regs.forEach(r => upsertReg_(sheet, r));
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: "St. Gabriel Clinic Sheets Sync" }))
    .setMimeType(ContentService.MimeType.JSON);
}
