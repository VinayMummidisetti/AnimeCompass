/**
 * Portfolio Contact Enquiries — Google Apps Script Backend
 *
 * Setup:
 * 1. Create a Google Sheet named "Portfolio Contact Enquiries".
 * 2. Open Extensions -> Apps Script, paste this code into Code.gs, and save.
 * 3. Run `setupSpreadsheet` once from the Apps Script editor to format headers & filters.
 * 4. Deploy -> New deployment -> Web app:
 *    - Execute as: Me (vinaymummidisetti249@gmail.com)
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into `CONTACT_SCRIPT_URL` in `src/data/portfolioData.ts`.
 */

const CONFIG = {
  NOTIFICATION_EMAIL: 'vinaymummidisetti249@gmail.com',
  SPREADSHEET_ID: '', // Leave empty if bound to the Sheet, or paste your Spreadsheet ID
  SHEET_NAME: 'Enquiries',
  TIMEZONE: 'Asia/Kolkata',
  RATE_LIMIT_SECONDS: 60,
};

const HEADERS = [
  'Submission ID',
  'Date',
  'Time',
  'Full Name',
  'Email Address',
  'Subject',
  'Message',
  'Status',
];

function getSpreadsheet_() {
  if (CONFIG.SPREADSHEET_ID) {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('No active spreadsheet found. Set CONFIG.SPREADSHEET_ID or bind script to a Sheet.');
  }
  return active;
}

function getOrCreateSheet_() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    const firstSheet = ss.getSheets()[0];
    if (firstSheet && firstSheet.getLastRow() === 0 && firstSheet.getName() === 'Sheet1') {
      firstSheet.setName(CONFIG.SHEET_NAME);
      sheet = firstSheet;
    } else {
      sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    }
  }
  return sheet;
}

/**
 * Run this once manually from the Apps Script editor to initialize & format the sheet.
 */
function setupSpreadsheet() {
  const sheet = getOrCreateSheet_();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  } else {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }

  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange
    .setFontWeight('bold')
    .setFontColor('#FFFFFF')
    .setBackground('#0F172A')
    .setHorizontalAlignment('left')
    .setVerticalAlignment('middle');

  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), HEADERS.length).createFilter();
  }

  const widths = [165, 115, 115, 190, 230, 240, 420, 105];
  widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
  sheet.getRange('G:G').setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
}

function sanitizeText_(value, maxLength) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return cleaned.slice(0, maxLength);
}

function escapeSheetFormula_(value) {
  if (/^[=+\-@]/.test(value)) {
    return "'" + value;
  }
  return value;
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function generateSubmissionId_(now) {
  const datePart = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyyMMdd');
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return 'ENQ-' + datePart + '-' + randomPart;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'Portfolio Contact Enquiry API',
    timezone: CONFIG.TIMEZONE,
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Empty request payload.' });
    }

    const data = JSON.parse(e.postData.contents);

    // Honeypot spam check — silently succeed without storing or emailing
    if (data.website && String(data.website).trim() !== '') {
      return jsonResponse_({ ok: true, filtered: true });
    }

    const fullName = sanitizeText_(data.fullName, 120);
    const email = sanitizeText_(data.email, 160).toLowerCase();
    const subject = sanitizeText_(data.subject, 200);
    const message = sanitizeText_(data.message, 3000);

    if (!fullName || !email || !subject || !message) {
      return jsonResponse_({
        ok: false,
        error: 'Please fill in all required fields: Full Name, Email Address, Subject, and Message.',
      });
    }

    if (!isValidEmail_(email)) {
      return jsonResponse_({
        ok: false,
        error: 'Please enter a valid email address.',
      });
    }

    // Basic per-email rate limiting
    const cache = CacheService.getScriptCache();
    const rateKey = 'rl_' + Utilities.base64EncodeWebSafe(email).slice(0, 40);
    if (cache.get(rateKey)) {
      return jsonResponse_({
        ok: false,
        error: 'You recently submitted an enquiry. Please wait a minute before sending another.',
      });
    }
    cache.put(rateKey, '1', CONFIG.RATE_LIMIT_SECONDS);

    const now = new Date();
    const submissionId = generateSubmissionId_(now);
    const dateStr = Utilities.formatDate(now, CONFIG.TIMEZONE, 'dd MMM yyyy');
    const timeStr = Utilities.formatDate(now, CONFIG.TIMEZONE, 'hh:mm:ss a') + ' IST';

    // Save to Google Sheet (append only, never overwrite)
    const sheet = getOrCreateSheet_();
    if (sheet.getLastRow() === 0) {
      setupSpreadsheet();
    }

    sheet.appendRow([
      submissionId,
      dateStr,
      timeStr,
      escapeSheetFormula_(fullName),
      escapeSheetFormula_(email),
      escapeSheetFormula_(subject),
      escapeSheetFormula_(message),
      'New',
    ]);

    // Send Gmail notification
    const emailSubject = 'New Portfolio Enquiry - ' + fullName;
    const plainBody = [
      'New enquiry received through your portfolio website.',
      '',
      'Visitor Details:',
      '- Name: ' + fullName,
      '- Email: ' + email,
      '- Subject: ' + subject,
      '- Message: ' + message,
      '',
      'Submission Details:',
      '- Date: ' + dateStr,
      '- Time: ' + timeStr,
      '- Submission ID: ' + submissionId,
    ].join('\n');

    const htmlBody =
      '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;color:#0f172a;">' +
      '<h2 style="margin:0 0 12px;color:#1e3a8a;">New Portfolio Enquiry</h2>' +
      '<p style="margin:0 0 18px;color:#475569;">New enquiry received through your portfolio website.</p>' +
      '<div style="background:#ffffff;padding:16px;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:16px;">' +
      '<h3 style="margin:0 0 10px;font-size:14px;color:#334155;">Visitor Details</h3>' +
      '<p style="margin:4px 0;"><strong>Name:</strong> ' + fullName + '</p>' +
      '<p style="margin:4px 0;"><strong>Email:</strong> <a href="mailto:' + email + '">' + email + '</a></p>' +
      '<p style="margin:4px 0;"><strong>Subject:</strong> ' + subject + '</p>' +
      '<p style="margin:10px 0 0;"><strong>Message:</strong><br/>' + message.replace(/\n/g, '<br/>') + '</p>' +
      '</div>' +
      '<div style="background:#ffffff;padding:14px 16px;border-radius:8px;border:1px solid #e2e8f0;font-size:13px;color:#475569;">' +
      '<p style="margin:3px 0;"><strong>Date:</strong> ' + dateStr + '</p>' +
      '<p style="margin:3px 0;"><strong>Time:</strong> ' + timeStr + '</p>' +
      '<p style="margin:3px 0;"><strong>Submission ID:</strong> ' + submissionId + '</p>' +
      '</div>' +
      '</div>';

    GmailApp.sendEmail(CONFIG.NOTIFICATION_EMAIL, emailSubject, plainBody, {
      htmlBody: htmlBody,
      replyTo: email,
      name: 'Portfolio Enquiry System',
    });

    return jsonResponse_({
      ok: true,
      submissionId: submissionId,
      date: dateStr,
      time: timeStr,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: 'Unable to process your enquiry right now. Please try again shortly.',
    });
  }
}
