import { useMemo, useState } from 'react';
import {
  groupEntriesByWeek,
  addTimes,
  formatWeekEndingDisplay,
  getDayOfWeek,
  formatDateMMDDYY,
} from '../utils/timeArithmetic';
import { deleteEntry, clearAllEntries } from '../utils/dataStore';

export default function TimeReport({ entries, onEntriesChanged }) {
  const [showManage, setShowManage] = useState(false);
  const grouped = useMemo(() => groupEntriesByWeek(entries), [entries]);

  function handleDelete(id) {
    deleteEntry(id);
    onEntriesChanged();
  }

  function handleClearAll() {
    if (window.confirm('Delete all saved entries? This cannot be undone.')) {
      clearAllEntries();
      onEntriesChanged();
    }
  }

  if (entries.length === 0) {
    return (
      <div className="report-empty">
        <span className="empty-icon">📷</span>
        <p>No entries yet.</p>
        <p className="empty-sub">Go to <strong>Add Photos</strong> to get started.</p>
      </div>
    );
  }

  return (
    <div className="report-container">
      <div className="report-toolbar">
        <button className="manage-btn" onClick={() => setShowManage((v) => !v)}>
          {showManage ? 'Done' : 'Manage'}
        </button>
        {showManage && (
          <button className="clear-all-btn" onClick={handleClearAll}>
            Clear All
          </button>
        )}
      </div>

      {grouped.map(([weekKey, { weekEnding, lac, ups }], idx) => (
        <div key={weekKey}>
          {idx > 0 && <hr className="week-divider" />}

          {lac.length > 0 && (
            <WeekSection
              emoji="✈️"
              label="LAC Avionics"
              weekEnding={weekEnding}
              entries={lac}
              showManage={showManage}
              onDelete={handleDelete}
            />
          )}

          {ups.length > 0 && (
            <WeekSection
              emoji="📦"
              label="UPS"
              weekEnding={weekEnding}
              entries={ups}
              showManage={showManage}
              onDelete={handleDelete}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function WeekSection({ emoji, label, weekEnding, entries, showManage, onDelete }) {
  return (
    <div className="week-section">
      <div className="week-header">
        <span className="week-emoji">{emoji}</span>
        <div>
          <div className="week-job-name">{label}</div>
          <div className="week-ending-label">Week Ending {formatWeekEndingDisplay(weekEnding)}</div>
        </div>
      </div>

      <ul className="entry-list">
        {entries.map((entry) => (
          <li key={entry.id} className="entry-row">
            <span className="entry-day">
              <strong>{getDayOfWeek(entry.date)}, {formatDateMMDDYY(entry.date)}</strong>
            </span>
            <span className="entry-right">
              <strong>{entry.hours}</strong>
              {showManage && (
                <button className="delete-btn" onClick={() => onDelete(entry.id)} aria-label="Delete">
                  ✕
                </button>
              )}
            </span>
          </li>
        ))}
        <li className="entry-row week-total-row">
          <span><strong>Week Total</strong></span>
          <span><strong>({addTimes(entries.map((e) => e.hours))})</strong></span>
        </li>
      </ul>
    </div>
  );
}
