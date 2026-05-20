import Tesseract from 'tesseract.js';

const MONTH_MAP = {
  JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06',
  JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12',
};

export async function extractFromImage(imageFile, jobType, onProgress) {
  const { data } = await Tesseract.recognize(imageFile, 'eng', {
    logger: (m) => {
      if (onProgress && m.status === 'recognizing text') {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });

  const text = data.text;

  if (jobType === 'LAC') return extractLAC(text);
  return extractUPS(text);
}

function extractLAC(text) {
  // Date: MM/DD/YY
  const dateMatch = text.match(/\b(\d{2})\/(\d{2})\/(\d{2})\b/);
  if (!dateMatch) throw new Error('Could not find a date (MM/DD/YY) in the LAC image.');

  const [, mo, dd, yy] = dateMatch;
  const dateStr = `${2000 + parseInt(yy, 10)}-${mo}-${dd}`;

  // Total: find line containing "TOTAL" and grab the HH:MM on that line
  const lines = text.split('\n');
  let totalTime = null;

  for (const line of lines) {
    if (/\bTOTAL\b/i.test(line)) {
      const t = line.match(/\b(\d{1,2}:\d{2})\b/);
      if (t) { totalTime = t[1]; break; }
    }
  }

  // Fallback: last HH:MM in the entire text
  if (!totalTime) {
    const all = [...text.matchAll(/\b(\d{1,2}:\d{2})\b/g)];
    if (all.length) totalTime = all[all.length - 1][1];
  }

  if (!totalTime) throw new Error('Could not find TOTAL hours in the LAC image.');

  return { date: dateStr, hours: totalTime, jobType: 'LAC' };
}

function extractUPS(text) {
  // Date: MONTH DD, YYYY  (e.g. MAY 19, 2026)
  const dateMatch = text.match(
    /\b(JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUN(?:E)?|JUL(?:Y)?|AUG(?:UST)?|SEP(?:TEMBER)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)\s+(\d{1,2}),?\s+(\d{4})\b/i
  );
  if (!dateMatch) throw new Error('Could not find a date (MONTH DD, YYYY) in the UPS image.');

  const abbr = dateMatch[1].slice(0, 3).toUpperCase();
  const mo = MONTH_MAP[abbr];
  const dd = String(dateMatch[2]).padStart(2, '0');
  const yyyy = dateMatch[3];
  const dateStr = `${yyyy}-${mo}-${dd}`;

  // Daily Total: find label then extract HH:MM from same or next line
  const lines = text.split('\n');
  let totalTime = null;

  for (let i = 0; i < lines.length; i++) {
    if (/daily\s*total/i.test(lines[i])) {
      const onSameLine = lines[i].match(/\b(\d{1,2}:\d{2})\b/);
      if (onSameLine) { totalTime = onSameLine[1]; break; }

      if (i + 1 < lines.length) {
        const onNext = lines[i + 1].match(/\b(\d{1,2}:\d{2})\b/);
        if (onNext) { totalTime = onNext[1]; break; }
      }
    }
  }

  if (!totalTime) throw new Error('Could not find "Daily Total" hours in the UPS image.');

  return { date: dateStr, hours: totalTime, jobType: 'UPS' };
}
