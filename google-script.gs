/**
 * كشف إقرار إنهاء المنهج — متوسطة خيبر الجنوب
 * إعداد: أ. أحلام راشد
 *
 * الصقي هذا الكود في مشروع جديد على script.google.com
 * (الجدول يُنشأ تلقائياً في Google Drive).
 * غيّري الرمز السري أدناه إلى رمز تختارينه.
 */
const TEACHER_PIN = "1234";          // ← غيّري الرمز السري هنا
const SHEET_NAME  = "الإقرارات";

// ينشئ جدول «إقرارات إنهاء المنهج» في Google Drive تلقائياً أول مرة
function getSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty("SHEET_ID");
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  let ss;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (!ss) ss = SpreadsheetApp.create("إقرارات إنهاء المنهج - متوسطة خيبر الجنوب");
  props.setProperty("SHEET_ID", ss.getId());
  return ss;
}

// شغّلي هذه الدالة مرة واحدة (زر ▶ تشغيل) لإنشاء الجدول ومنح الصلاحيات
function setup() {
  const ss = getSpreadsheet_();
  getSheet_();
  Logger.log("رابط الجدول: " + ss.getUrl());
}

function getSheet_() {
  const ss = getSpreadsheet_();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["الوقت", "الصف", "الفصل", "الفصل الدراسي", "المواد", "اسم الطالبة", "التوقيع"]);
    sh.setRightToLeft(true);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// الطالبة ترسل إقرارها
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.name || !d.sig || !d.grade) return json_({ ok: false, error: "missing" });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    getSheet_().appendRow([new Date(), d.grade, "'" + (d.section || ""), d.term, d.subjects,
                           String(d.name).slice(0, 100), String(d.sig).slice(0, 49000)]);
    lock.releaseLock();
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// المعلمة تحمّل الإقرارات (بالرمز السري)
function doGet(e) {
  if (!e.parameter.key || e.parameter.key !== TEACHER_PIN) return json_({ ok: false, error: "key" });
  const values = getSheet_().getDataRange().getValues().slice(1);
  const rows = values.map(r => ({
    time: r[0], grade: r[1], section: String(r[2]), term: r[3],
    subjects: r[4], name: r[5], sig: r[6]
  }));
  return json_({ ok: true, rows: rows });
}
