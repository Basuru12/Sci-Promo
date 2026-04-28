"use client";

import { useEffect, useMemo, useState } from "react";

type Mode = "focus" | "shortBreak";

const modeLabels: Record<Mode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
};

const clampMinutes = (value: number) => Math.min(90, Math.max(1, value));

const toClock = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainderSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainderSeconds).padStart(2, "0")}`;
};

export default function Home() {
  const [mode, setMode] = useState<Mode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
  const [remainingSeconds, setRemainingSeconds] = useState(focusMinutes * 60);

  const modeDurations = useMemo(
    () => ({
      focus: focusMinutes * 60,
      shortBreak: shortBreakMinutes * 60,
    }),
    [focusMinutes, shortBreakMinutes],
  );

  useEffect(() => {
    setRemainingSeconds(modeDurations[mode]);
  }, [mode, modeDurations]);

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      setRemainingSeconds((currentSeconds) => {
        if (currentSeconds <= 1) {
          const nextMode: Mode = mode === "focus" ? "shortBreak" : "focus";
          setMode(nextMode);
          return modeDurations[nextMode];
        }
        return currentSeconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning, mode, modeDurations]);

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setRemainingSeconds(modeDurations[mode]);
  };

  const skipToNext = () => {
    setIsRunning(false);
    setMode((currentMode) => (currentMode === "focus" ? "shortBreak" : "focus"));
  };

  return (
    <main className={`pomodoro-shell ${mode === "focus" ? "focus" : "break"}`}>
      <section className="pomodoro-card">
        <p className="pomodoro-caption">Scientific Pomodoro</p>
        <h1 className="pomodoro-title">Stay on track, one session at a time.</h1>

        <div className="mode-tabs" role="tablist" aria-label="Timer modes">
          {(Object.keys(modeLabels) as Mode[]).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={option === mode}
              className={option === mode ? "tab active" : "tab"}
              onClick={() => switchMode(option)}
            >
              {modeLabels[option]}
            </button>
          ))}
        </div>

        <p className="timer-display" aria-live="polite">
          {toClock(remainingSeconds)}
        </p>

        <div className="control-row">
          <button type="button" className="btn btn-primary" onClick={() => setIsRunning((run) => !run)}>
            {isRunning ? "Pause" : "Start"}
          </button>
          <button type="button" className="btn" onClick={resetTimer} disabled={remainingSeconds === modeDurations[mode]}>
            Reset
          </button>
          <button type="button" className="btn" onClick={skipToNext}>
            Skip
          </button>
        </div>

        <div className="settings-grid">
          <label className="setting">
            Focus (minutes)
            <input
              type="number"
              min={1}
              max={90}
              value={focusMinutes}
              onChange={(event) => {
                const nextMinutes = clampMinutes(Number(event.target.value) || 1);
                setFocusMinutes(nextMinutes);
                if (mode === "focus") {
                  setIsRunning(false);
                }
              }}
            />
          </label>
          <label className="setting">
            Short Break (minutes)
            <input
              type="number"
              min={1}
              max={30}
              value={shortBreakMinutes}
              onChange={(event) => {
                const nextMinutes = Math.min(30, clampMinutes(Number(event.target.value) || 1));
                setShortBreakMinutes(nextMinutes);
                if (mode === "shortBreak") {
                  setIsRunning(false);
                }
              }}
            />
          </label>
        </div>
      </section>
    </main>
  );
}
