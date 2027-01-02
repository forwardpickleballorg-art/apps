/**
 * KPC Clinic @ Kanata — Google Sheets Live Sync & Confirmation Email
 *
 * Setup / Update (1 minute):
 * 1. Open your Google Sheet ("St. Gabriel Clinic Registrations").
 * 2. Click Extensions -> Apps Script.
 * 3. Replace all code with this file and click Save.
 * 4. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version: "New version" -> Deploy.
 *    (If first time: Deploy -> New deployment -> Web app -> Execute as: Me, Who has access: Anyone.)
 * 5. Click "Authorize access" when prompted so Google can send confirmation emails.
 */

const SHEET_NAME = "Registrations";
const CC_EMAIL = "kanatapickleballclub@gmail.com";
const HEADERS = [
  "Reg ID", "Updated", "Date", "Time", "Topic",
  "Player Name", "Email", "Phone", "Players",
  "Level", "Status", "Paid", "Notes", "Waiver Accepted"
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
  } else {
    // Seamlessly add any newly appended header columns (e.g., Waiver Accepted)
    const curCols = sheet.getLastColumn();
    if (curCols < HEADERS.length) {
      for (let c = curCols; c < HEADERS.length; c++) {
        sheet.getRange(1, c + 1).setValue(HEADERS[c]).setFontWeight("bold");
      }
    }
  }
  return sheet;
}

function formatWaiverCell_(r) {
  if (!r.waiverAccepted) return r.isGeneric ? "N/A (Interest)" : "No";
  return "Yes (" + (r.waiverAcceptedAt || new Date().toISOString()) + ")";
}

function rowFromReg_(r) {
  const status = r.isGeneric
    ? "Interest / Comment"
    : (r.status || (r.waitlist ? "Waitlist" : "Confirmed"));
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
    status,
    r.paid ? "Paid" : "Unpaid",
    r.notes || "",
    formatWaiverCell_(r)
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
    return { isNew: false };
  } else {
    sheet.appendRow(rowVals);
    return { isNew: true };
  }
}

function sendConfirmationEmail_(reg) {
  const to = String(reg.email || "").trim();
  if (!to || to.indexOf("@") === -1) return false;

  const isGeneric = !!reg.isGeneric;
  const playersNum = Number(reg.players) || 1;
  const subject = isGeneric
    ? "Thank You for Your Interest — KPC Clinic @ Kanata"
    : (reg.waitlist ? "Waitlist Confirmation — KPC Clinic @ Kanata" : "Registration Confirmed — KPC Clinic @ Kanata");

  const lines = [
    "Hi " + (reg.name || "Player") + ",",
    "",
    isGeneric
      ? "Thank you for submitting your interest and comment for KPC Clinic @ Kanata! We have received your message and will follow up as new dates open."
      : (reg.waitlist
          ? "Thank you for signing up for KPC Clinic @ Kanata! You have been added to the waitlist and we will contact you if a spot opens."
          : "Thank you for registering for KPC Clinic @ Kanata! Your spot is confirmed."),
    "",
    "--- Registration Summary ---",
    "Clinic: " + (reg.topic || "KPC Clinic @ Kanata"),
    "Dates: " + (reg.date || "TBD"),
    isGeneric ? "" : ("Time: " + (reg.time || "6:30 PM–8:00 PM")),
    "Location: St. Gabriel School, 400 Keyrock Dr, Kanata",
    "Players: " + playersNum + (playersNum === 1 ? " player" : " players"),
    "Skill Level: " + (reg.level || "—"),
    "Phone: " + (reg.phone || "—"),
    reg.notes ? ("Your Comment: " + reg.notes) : "",
    ""
  ].filter(line => line !== null && line !== undefined);

  if (!isGeneric) {
    lines.push(
      "--- Pricing & What to Bring ---",
      "Fee: $59 per player, per clinic (3 Mondays). Youth & young adults (ages 27 and under), social workers, city staff, non-profit workers, police officers, and firefighters in Kanata & Ottawa receive a 15% community discount.",
      "Required gear: Protective eyewear / eye protection gear (required) and clean indoor non-marking court shoes, plus your paddle & water bottle.",
      "",
      "--- Safety & Injury Waiver (Accepted) ---",
      "Waiver Accepted: " + formatWaiverCell_(reg),
      "Player: " + (reg.name || "—") + " (" + to + ")",
      "",
      "Waiver Terms Agreed To:",
      "1. Inherent Risk: Pickleball is an active sport that carries inherent risks of physical injury.",
      "2. Eye Protection Required: Protective eyewear / eye protection gear is required for on-court play, along with clean indoor non-marking court shoes.",
      "3. Personal Responsibility: Each player is solely responsible for their own safety, warm-up, protective eyewear, and physical well-being at all times on and off the court.",
      "4. Release of Liability: By registering and participating in this clinic, the player acknowledges and agrees to this injury waiver. Neither the coach, Forward Pickleball, KPC (Kanata Pickleball Club), nor St. Gabriel School assumes liability for any injury, accident, or loss during the clinic.",
      ""
    );
  }

  lines.push(
    "Clinic Page: https://forwardpickleball.org/apps/clinic/",
    "Clinic Agenda & Waiver: https://forwardpickleball.org/apps/clinic/agenda.html#waiver",
    "",
    "See you on the courts!",
    "KPC (Kanata Pickleball Club) & Forward Pickleball",
    "https://forwardpickleball.org/contact/"
  );

  MailApp.sendEmail({
    to: to,
    cc: CC_EMAIL,
    subject: subject,
    body: lines.join("\n")
  });
  return true;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const sheet = getSheet_();
    let emailSent = false;
    let mailError = "";

    if (payload.action === "upsert" && payload.reg) {
      const res = upsertReg_(sheet, payload.reg);
      if (res.isNew && payload.sendEmail !== false) {
        try {
          emailSent = sendConfirmationEmail_(payload.reg);
        } catch (mailErr) {
          mailError = String(mailErr);
        }
      }
    } else if (payload.action === "cancel" && payload.id) {
      const existingRow = findRowById_(sheet, payload.id);
      if (existingRow > 0) {
        sheet.getRange(existingRow, 2).setValue(new Date().toISOString());
        sheet.getRange(existingRow, 11).setValue("Cancelled");
      }
    } else if (payload.action === "syncAll" && Array.isArray(payload.regs)) {
      payload.regs.forEach(r => upsertReg_(sheet, r));
    }

    const out = { ok: true, emailSent: emailSent };
    if (mailError) out.mailError = mailError;
    return ContentService
      .createTextOutput(JSON.stringify(out))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function testEmailPermission() {
  Logger.log("Remaining daily email quota: " + MailApp.getRemainingDailyQuota());
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: "KPC Clinic Sheets Sync & Email" }))
    .setMimeType(ContentService.MimeType.JSON);
}
