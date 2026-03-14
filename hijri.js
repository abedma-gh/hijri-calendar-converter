/**
 * Gregorian to Hijri (Islamic) Calendar Converter
 *
 * Uses the browser's built-in Intl.DateTimeFormat with the
 * "islamic-umalqura" calendar for accurate conversion.
 */

/* ---------- Hijri month metadata ---------- */

const HIJRI_MONTHS_EN = [
  'Muharram', 'Safar', 'Rabi\' al-Awwal', 'Rabi\' al-Thani',
  'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', 'Sha\'ban',
  'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'
];

const HIJRI_MONTHS_AR = [
  '\u0645\u062d\u0631\u0651\u0645',
  '\u0635\u0641\u0631',
  '\u0631\u0628\u064a\u0639 \u0627\u0644\u0623\u0648\u0651\u0644',
  '\u0631\u0628\u064a\u0639 \u0627\u0644\u062b\u0627\u0646\u064a',
  '\u062c\u0645\u0627\u062f\u0649 \u0627\u0644\u0623\u0648\u0644\u0649',
  '\u062c\u0645\u0627\u062f\u0649 \u0627\u0644\u062b\u0627\u0646\u064a\u0629',
  '\u0631\u062c\u0628',
  '\u0634\u0639\u0628\u0627\u0646',
  '\u0631\u0645\u0636\u0627\u0646',
  '\u0634\u0648\u0651\u0627\u0644',
  '\u0630\u0648 \u0627\u0644\u0642\u0639\u062f\u0629',
  '\u0630\u0648 \u0627\u0644\u062d\u062c\u0651\u0629'
];

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_AR = [
  '\u0627\u0644\u0623\u062d\u062f',
  '\u0627\u0644\u0627\u062b\u0646\u064a\u0646',
  '\u0627\u0644\u062b\u0644\u0627\u062b\u0627\u0621',
  '\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621',
  '\u0627\u0644\u062e\u0645\u064a\u0633',
  '\u0627\u0644\u062c\u0645\u0639\u0629',
  '\u0627\u0644\u0633\u0628\u062a'
];

const ARABIC_DIGITS = ['\u0660','\u0661','\u0662','\u0663','\u0664','\u0665','\u0666','\u0667','\u0668','\u0669'];

function toArabicDigits(n) {
  return String(n).replace(/\d/g, d => ARABIC_DIGITS[d]);
}

/* ---------- Intl-based conversion ---------- */

/**
 * Extract numeric Hijri year, month, and day from a Date object
 * using Intl.DateTimeFormat with the islamic-umalqura calendar.
 */
function gregorianToHijri(date) {
  // Format parts using the Umm al-Qura calendar (en locale for Latin numerals)
  const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const parts = formatter.formatToParts(date);
  let hijriDay, hijriMonth, hijriYear;

  for (const part of parts) {
    if (part.type === 'day') hijriDay = parseInt(part.value, 10);
    if (part.type === 'month') hijriMonth = parseInt(part.value, 10);
    if (part.type === 'year') hijriYear = parseInt(part.value, 10);
  }

  return { year: hijriYear, month: hijriMonth, day: hijriDay };
}

/* ---------- UI ---------- */

const dateInput = document.getElementById('dateInput');
const convertBtn = document.getElementById('convertBtn');
const resultDiv = document.getElementById('result');
const errorDiv = document.getElementById('error');

// Default to today
const today = new Date();
dateInput.value = today.toISOString().split('T')[0];

convertBtn.addEventListener('click', convert);
dateInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') convert(); });

function convert() {
  errorDiv.classList.remove('show');
  resultDiv.classList.remove('show');

  const val = dateInput.value;
  if (!val) {
    showError('Please select a date.');
    return;
  }

  const [y, m, d] = val.split('-').map(Number);
  // Use UTC to avoid timezone shifting the date
  const date = new Date(Date.UTC(y, m - 1, d));

  let result;
  try {
    result = gregorianToHijri(date);
  } catch (e) {
    showError('Could not convert this date. Your browser may not support the islamic-umalqura calendar.');
    return;
  }

  if (!result || !result.year || !result.month || !result.day) {
    showError('Could not convert this date.');
    return;
  }

  const dow = new Date(y, m - 1, d).getDay();

  // Arabic display
  const arabicDate = toArabicDigits(result.day) + ' ' +
    HIJRI_MONTHS_AR[result.month - 1] + ' ' +
    toArabicDigits(result.year) + ' \u0647\u0640';

  document.getElementById('hijriArabic').textContent = arabicDate;
  document.getElementById('hijriEnglish').textContent =
    result.day + ' ' + HIJRI_MONTHS_EN[result.month - 1] + ' ' + result.year + ' AH';
  document.getElementById('hijriYear').textContent = result.year + ' AH';
  document.getElementById('hijriMonth').textContent =
    HIJRI_MONTHS_EN[result.month - 1] + ' (' + HIJRI_MONTHS_AR[result.month - 1] + ')';
  document.getElementById('hijriDay').textContent = result.day;
  document.getElementById('weekday').textContent =
    WEEKDAYS_EN[dow] + ' / ' + WEEKDAYS_AR[dow];

  resultDiv.classList.add('show');
}

function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.classList.add('show');
}

// Auto-convert on load
convert();
