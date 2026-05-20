import { useState, useRef } from 'react';
import { classifyImage } from '../utils/imageClassifier';
import { extractFromImage } from '../utils/ocrExtractor';
import { saveEntry } from '../utils/dataStore';

const JOB_LABELS = { LAC: '✈️ LAC Avionics', UPS: '📦 UPS' };

export default function ImageCapture({ onNewEntry }) {
  const [jobs, setJobs] = useState([]); // [{ file, status, message, progress }]
  const cameraRef = useRef(null);
  const libraryRef = useRef(null);

  function addJob(file) {
    const id = `${file.name}-${Date.now()}`;
    setJobs((prev) => [...prev, { id, name: file.name, status: 'pending', message: '', progress: 0 }]);
    runJob(file, id);
  }

  function updateJob(id, patch) {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  }

  async function runJob(file, id) {
    try {
      updateJob(id, { status: 'classifying', message: 'Detecting job type…' });
      const jobType = await classifyImage(file);
      updateJob(id, { message: `Detected: ${JOB_LABELS[jobType]}` });

      updateJob(id, { status: 'extracting', message: 'Reading text…' });
      const data = await extractFromImage(file, jobType, (pct) => {
        updateJob(id, { progress: pct, message: `Reading text… ${pct}%` });
      });

      updateJob(id, { status: 'saving', message: 'Saving…' });
      const result = saveEntry(data);

      if (!result.saved) {
        updateJob(id, {
          status: 'duplicate',
          message: `Already saved: ${data.date} (${JOB_LABELS[jobType]})`,
        });
      } else {
        updateJob(id, {
          status: 'done',
          message: `Saved: ${data.date} — ${data.hours} (${JOB_LABELS[jobType]})`,
        });
        onNewEntry({ ...data, id: `${data.date}_${data.jobType}`, processedAt: new Date().toISOString() });
      }
    } catch (err) {
      updateJob(id, {
        status: 'error',
        message: `${err.message}`,
      });
    }
  }

  function handleFiles(fileList) {
    [...fileList].forEach(addJob);
  }

  return (
    <div className="capture-container">
      <div className="upload-buttons">
        <button className="upload-btn primary" onClick={() => cameraRef.current?.click()}>
          📷 Take Photo
        </button>
        <button className="upload-btn secondary" onClick={() => libraryRef.current?.click()}>
          🖼 Choose from Library
        </button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
      />
      <input
        ref={libraryRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
      />

      <p className="upload-hint">
        Blue screen → ✈️ LAC Avionics &nbsp;|&nbsp; White screen → 📦 UPS
      </p>

      {jobs.length > 0 && (
        <div className="job-list">
          {jobs.map((job) => (
            <div key={job.id} className={`job-card status-${job.status}`}>
              <div className="job-name">{job.name}</div>
              <div className="job-message">{job.message}</div>
              {job.status === 'extracting' && (
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${job.progress}%` }} />
                </div>
              )}
            </div>
          ))}
          {jobs.length > 0 && (
            <button className="clear-log-btn" onClick={() => setJobs([])}>
              Clear log
            </button>
          )}
        </div>
      )}
    </div>
  );
}
