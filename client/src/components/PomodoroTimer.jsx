import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

const MODES = {
  focus: { label: 'Focus (25m)', seconds: 25 * 60 },
  short: { label: 'Short Break', seconds: 5 * 60 },
  long: { label: 'Long Break', seconds: 15 * 60 },
};

const RADIUS = 62;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PomodoroTimer() {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const selectMode = (nextMode) => {
    setMode(nextMode);
    setRunning(false);
    setSecondsLeft(MODES[nextMode].seconds);
  };

  const reset = () => {
    setRunning(false);
    setSecondsLeft(MODES[mode].seconds);
  };

  const totalSeconds = MODES[mode].seconds;
  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Timer size={18} color="var(--primary)" /> Focus Timer (Pomodoro)
        </h2>
        <span className={`badge ${running ? 'badge-success' : 'badge-primary'}`}>
          {running ? 'In Session' : 'Ready'}
        </span>
      </div>
      <div className="card-body">
        <div className="pomodoro-box">
          <div className="pomodoro-modes">
            {Object.entries(MODES).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                className={`pomodoro-mode-btn ${mode === key ? 'active' : ''}`}
                onClick={() => selectMode(key)}
              >
                {cfg.label}
              </button>
            ))}
          </div>

          <div className="pomodoro-ring-wrap">
            <svg className="pomodoro-ring-svg" width="148" height="148" viewBox="0 0 148 148">
              <circle cx="74" cy="74" r={RADIUS} fill="none" stroke="#e2e8f0" strokeWidth="8" />
              <circle
                cx="74"
                cy="74"
                r={RADIUS}
                fill="none"
                stroke="#0f766e"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.5s linear' }}
              />
            </svg>
            <div className="pomodoro-clock">
              {mins}:{secs}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause size={15} /> : <Play size={15} />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={reset}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
