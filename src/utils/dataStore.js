const KEY = 'work_hours_entries';

function entryId(date, jobType) {
  return `${date}_${jobType}`;
}

export function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function persist(entries) {
  localStorage.setItem(KEY, JSON.stringify(entries));
}

// Returns { saved: true } or { saved: false, reason: 'duplicate' }
export function saveEntry(entry) {
  const entries = loadEntries();
  const id = entryId(entry.date, entry.jobType);

  if (entries.some((e) => e.id === id)) {
    return { saved: false, reason: 'duplicate' };
  }

  entries.push({ ...entry, id, processedAt: new Date().toISOString() });
  persist(entries);
  return { saved: true };
}

export function deleteEntry(id) {
  persist(loadEntries().filter((e) => e.id !== id));
}

export function clearAllEntries() {
  localStorage.removeItem(KEY);
}
