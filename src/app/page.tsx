"use client";
import { useState, useEffect, useCallback } from "react";
import {
  AppData, DEFAULT_DATA, WEEK_META, SESSIONS, SESSION_EXERCISES,
  TM_INCREMENTS, calcWeight, Lift, WeekLog, SessionLog, ExerciseLog
} from "@/lib/data";

// ── Storage helpers ──────────────────────────────────────────────────────────
const STORAGE_KEY = "ppl_tracker_v1";
function loadData(): AppData {
  if (typeof window === "undefined") return DEFAULT_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    return { ...DEFAULT_DATA, ...JSON.parse(raw) };
  } catch { return DEFAULT_DATA; }
}
function saveData(d: AppData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
}

// ── Utility ──────────────────────────────────────────────────────────────────
function round(n: number, nearest = 2.5) {
  return Math.round(n / nearest) * nearest;
}

// ── Small Components ─────────────────────────────────────────────────────────
function Badge({ label, variant }: { label: string; variant?: "deload"|"main"|"fsl"|"cycle" }) {
  const styles: Record<string,string> = {
    deload: "bg-violet-900/60 text-violet-300 border-violet-700",
    main:   "bg-amber-900/60 text-amber-300 border-amber-700",
    fsl:    "bg-emerald-900/60 text-emerald-300 border-emerald-700",
    cycle:  "bg-sky-900/60 text-sky-300 border-sky-700",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded border font-mono tracking-wide ${styles[variant||"cycle"]}`}>
      {label}
    </span>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [view, setView] = useState<"dashboard"|"week"|"settings">("dashboard");
  const [activeWeek, setActiveWeek] = useState(1);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setData(loadData());
    setMounted(true);
  }, []);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData(prev => {
      const next = fn(structuredClone(prev));
      saveData(next);
      return next;
    });
  }, []);

  if (!mounted) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="text-zinc-500 font-mono text-sm tracking-widest">LOADING...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-zinc-100" style={{fontFamily:"'DM Mono', monospace"}}>
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-[#0a0a0f]/95 backdrop-blur border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-amber-400 text-lg font-bold tracking-widest">PPL</span>
            <span className="text-zinc-600">|</span>
            <span className="text-zinc-400 text-xs tracking-widest">5's PRO + FSL</span>
          </div>
          <nav className="flex gap-1">
            {(["dashboard","week","settings"] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded text-xs tracking-widest uppercase transition-all ${
                  view === v ? "bg-amber-400 text-black font-bold" : "text-zinc-500 hover:text-zinc-200"
                }`}>
                {v}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {view === "dashboard" && (
          <DashboardView data={data} onSelectWeek={(w) => { setActiveWeek(w); setView("week"); setActiveSession(null); }} />
        )}
        {view === "week" && (
          <WeekView
            data={data} week={activeWeek} update={update}
            activeSession={activeSession} setActiveSession={setActiveSession}
            onBack={() => setView("dashboard")}
          />
        )}
        {view === "settings" && (
          <SettingsView data={data} update={update} />
        )}
      </main>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function DashboardView({ data, onSelectWeek }: { data: AppData; onSelectWeek: (w: number) => void }) {
  const weeks = Array.from({ length: 12 }, (_, i) => i + 1);

  function weekProgress(week: number): number {
    const log = data.weekLogs[week];
    if (!log) return 0;
    let done = 0, total = 0;
    SESSIONS.forEach(s => {
      SESSION_EXERCISES[s].forEach(ex => {
        total++;
        if (log.sessions?.[s]?.[ex.name]?.completed) done++;
      });
    });
    return total ? Math.round(done / total * 100) : 0;
  }

  return (
    <div className="space-y-8">
      {/* TM Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(["Incline Press","OHP","Squat","Deadlift"] as Lift[]).map(lift => (
          <div key={lift} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="text-zinc-500 text-xs tracking-wider uppercase mb-1">{lift}</div>
            <div className="text-amber-400 text-2xl font-bold">{data.trainingMaxes[lift]}<span className="text-sm text-zinc-500 ml-1">kg</span></div>
            <div className="text-zinc-600 text-xs mt-1">+{TM_INCREMENTS[lift]}kg / cycle</div>
          </div>
        ))}
      </div>

      {/* Week Grid */}
      <div>
        <h2 className="text-zinc-500 text-xs tracking-widest uppercase mb-4">12-Week Programme</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {weeks.map(w => {
            const meta = WEEK_META[w];
            const pct = weekProgress(w);
            return (
              <button key={w} onClick={() => onSelectWeek(w)}
                className={`relative p-4 rounded-lg border text-left transition-all hover:scale-[1.02] group ${
                  meta.isDeload
                    ? "bg-violet-950/40 border-violet-800/50 hover:border-violet-600"
                    : "bg-zinc-900 border-zinc-800 hover:border-amber-700"
                }`}>
                <div className="flex items-start justify-between mb-3">
                  <span className="text-zinc-400 text-xs font-bold">W{w}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded text-center ${
                    meta.isDeload ? "bg-violet-900/60 text-violet-400" : "bg-zinc-800 text-zinc-500"
                  }`}>C{meta.cycle}</span>
                </div>
                <div className={`text-sm font-bold mb-2 ${meta.isDeload ? "text-violet-400" : "text-zinc-200"}`}>
                  {meta.isDeload ? "DELOAD" : `${meta.pcts.join("/")}%`}
                </div>
                {/* Progress bar */}
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${
                    pct === 100 ? "bg-emerald-500" : meta.isDeload ? "bg-violet-500" : "bg-amber-500"
                  }`} style={{ width: `${pct}%` }} />
                </div>
                {pct > 0 && <div className="text-zinc-600 text-xs mt-1">{pct}%</div>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Next cycle TM preview */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
        <h3 className="text-zinc-500 text-xs tracking-widest uppercase mb-4">Next Cycle TM (if progressing)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["Incline Press","OHP","Squat","Deadlift"] as Lift[]).map(lift => (
            <div key={lift}>
              <div className="text-zinc-600 text-xs mb-1">{lift}</div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-400 text-sm">{data.trainingMaxes[lift]}</span>
                <span className="text-zinc-700">→</span>
                <span className="text-emerald-400 font-bold text-sm">{data.trainingMaxes[lift] + TM_INCREMENTS[lift]} kg</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Week View ─────────────────────────────────────────────────────────────────
function WeekView({ data, week, update, activeSession, setActiveSession, onBack }:{
  data: AppData; week: number; update: (fn:(d:AppData)=>AppData)=>void;
  activeSession: string|null; setActiveSession: (s:string|null)=>void; onBack:()=>void;
}) {
  const meta = WEEK_META[week];

  function getLog(): WeekLog {
    return data.weekLogs[week] || { sessions:{}, bodyweight:"", sleep:"", energy:"", jointPain:"" };
  }

  function updateWeekField(field: keyof Omit<WeekLog,"sessions">, val: string) {
    update(d => {
      if (!d.weekLogs[week]) d.weekLogs[week] = { sessions:{}, bodyweight:"", sleep:"", energy:"", jointPain:"" };
      (d.weekLogs[week] as any)[field] = val;
      return d;
    });
  }

  const log = getLog();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={onBack} className="text-zinc-600 hover:text-zinc-300 mt-1 text-sm">← Back</button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-zinc-100">Week {week}</h1>
            <Badge label={`Cycle ${meta.cycle}`} variant="cycle" />
            {meta.isDeload && <Badge label="DELOAD" variant="deload" />}
          </div>
          <p className="text-zinc-500 text-sm mt-1">
            {meta.pcts.join("/")}% · FSL {meta.fslLabel} · {meta.accNote}
          </p>
          <p className="text-zinc-600 text-xs mt-0.5">🏃 {meta.cardio}</p>
        </div>
      </div>

      {/* Session tabs */}
      <div className="flex gap-2 flex-wrap">
        {SESSIONS.map(s => {
          const done = log.sessions?.[s] ? Object.values(log.sessions[s]).filter(e => e.completed).length : 0;
          const total = SESSION_EXERCISES[s].length;
          return (
            <button key={s} onClick={() => setActiveSession(activeSession === s ? null : s)}
              className={`px-3 py-1.5 rounded text-xs tracking-wide border transition-all ${
                activeSession === s
                  ? "bg-amber-400 text-black border-amber-400 font-bold"
                  : done === total
                    ? "bg-emerald-900/40 text-emerald-400 border-emerald-800"
                    : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-600"
              }`}>
              {s} {done > 0 && `${done}/${total}`}
            </button>
          );
        })}
      </div>

      {/* Session content */}
      {activeSession && (
        <SessionView
          session={activeSession} week={week} data={data} update={update}
          log={log.sessions?.[activeSession] || {}}
        />
      )}

      {!activeSession && (
        <div className="text-zinc-600 text-sm text-center py-12">
          Select a session above to log your workout
        </div>
      )}

      {/* Week tracking */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4">
        <h3 className="text-zinc-500 text-xs tracking-widest uppercase">Weekly Tracking</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {([
            ["bodyweight","Bodyweight (kg)","93"],
            ["sleep","Sleep avg (hrs)","8"],
            ["energy","Energy (1-10)","7"],
            ["jointPain","Joint Pain","none"],
          ] as [keyof Omit<WeekLog,"sessions">, string, string][]).map(([field, label, ph]) => (
            <div key={field}>
              <label className="text-zinc-600 text-xs block mb-1">{label}</label>
              <input
                value={(log as any)[field] || ""}
                onChange={e => updateWeekField(field, e.target.value)}
                placeholder={ph}
                className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-amber-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Next cycle TM (weeks 3, 7, 11) */}
      {meta.weekInCycle === 3 && (
        <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-lg p-5 space-y-3">
          <h3 className="text-emerald-400 text-xs tracking-widest uppercase">🔄 End of Cycle — Proposed Next TMs</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(["Incline Press","OHP","Squat","Deadlift"] as Lift[]).map(lift => (
              <div key={lift} className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">{lift}</span>
                <span className="text-emerald-400 font-bold">
                  {data.trainingMaxes[lift]} → {data.trainingMaxes[lift] + TM_INCREMENTS[lift]} kg
                </span>
              </div>
            ))}
          </div>
          <p className="text-zinc-600 text-xs">Update TMs in Settings if this cycle was clean.</p>
        </div>
      )}
    </div>
  );
}

// ── Session View ──────────────────────────────────────────────────────────────
function SessionView({ session, week, data, update, log }:{
  session: string; week: number; data: AppData;
  update: (fn:(d:AppData)=>AppData)=>void;
  log: SessionLog;
}) {
  const meta = WEEK_META[week];
  const exercises = SESSION_EXERCISES[session];

  function getExLog(name: string): ExerciseLog {
    return log[name] || { sets:[], reps:[], rir:"", notes:"", completed:false };
  }

  function updateExLog(exName: string, field: keyof ExerciseLog, val: any) {
    update(d => {
      if (!d.weekLogs[week]) d.weekLogs[week] = { sessions:{}, bodyweight:"", sleep:"", energy:"", jointPain:"" };
      if (!d.weekLogs[week].sessions) d.weekLogs[week].sessions = {};
      if (!d.weekLogs[week].sessions[session]) d.weekLogs[week].sessions[session] = {};
      if (!d.weekLogs[week].sessions[session][exName]) {
        d.weekLogs[week].sessions[session][exName] = { sets:[], reps:[], rir:"", notes:"", completed:false };
      }
      (d.weekLogs[week].sessions[session][exName] as any)[field] = val;
      return d;
    });
  }

  function toggleComplete(exName: string) {
    const ex = getExLog(exName);
    updateExLog(exName, "completed", !ex.completed);
  }

  function calcMainWeights(ex: typeof exercises[0]): number[] {
    if (!ex.isMain || !ex.tmLift) return [];
    const tm = data.trainingMaxes[ex.tmLift];
    if (ex.isFSL) {
      const pct = meta.fslPct;
      if (!pct) return [round(tm * 0.4), round(tm * 0.5), round(tm * 0.6)];
      return [round(tm * pct/100), round(tm * pct/100), round(tm * pct/100)];
    }
    if (meta.isDeload) {
      return meta.pcts.slice(0,3).map(p => round(tm * p/100));
    }
    return meta.pcts.map(p => round(tm * p/100));
  }

  return (
    <div className="space-y-3">
      {exercises.map((ex) => {
        const exLog = getExLog(ex.name);
        const weights = calcMainWeights(ex);

        return (
          <div key={ex.name} className={`border rounded-lg overflow-hidden transition-all ${
            exLog.completed
              ? "border-emerald-800/60 bg-emerald-950/20"
              : ex.isMain
                ? "border-amber-800/60 bg-amber-950/20"
                : "border-zinc-800 bg-zinc-900/50"
          }`}>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-medium text-sm ${
                      ex.isMain ? "text-amber-300" : "text-zinc-200"
                    }`}>{ex.name}</span>
                    {ex.isMain && !ex.isFSL && <Badge label="MAIN" variant="main" />}
                    {ex.isFSL && <Badge label="FSL" variant="fsl" />}
                  </div>
                  <div className="flex gap-3 mt-1 text-xs text-zinc-500 flex-wrap">
                    <span>{ex.sets} × {ex.reps}</span>
                    <span>RIR {ex.rir}</span>
                    <span>Rest {ex.rest}</span>
                  </div>
                  {ex.notes && <div className="text-zinc-600 text-xs mt-1 italic">{ex.notes}</div>}
                </div>
                <button
                  onClick={() => toggleComplete(ex.name)}
                  className={`shrink-0 w-7 h-7 rounded border-2 flex items-center justify-center transition-all ${
                    exLog.completed
                      ? "bg-emerald-500 border-emerald-500 text-black"
                      : "border-zinc-700 hover:border-emerald-600"
                  }`}>
                  {exLog.completed && <span className="text-xs">✓</span>}
                </button>
              </div>

              {/* Calculated weights for main lifts */}
              {ex.isMain && weights.length > 0 && (
                <div className="mt-3 flex gap-2 flex-wrap">
                  {weights.map((w, i) => (
                    <div key={i} className={`px-3 py-1.5 rounded text-sm font-bold border ${
                      ex.isMain && !ex.isFSL ? "bg-amber-950/60 border-amber-800 text-amber-300" : "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                    }`}>
                      {w} kg
                      {!ex.isFSL && !meta.isDeload && (
                        <span className="text-xs ml-1 opacity-60">({meta.pcts[i]}%)</span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Log inputs */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div>
                  <label className="text-zinc-600 text-xs block mb-1">Actual kg / set</label>
                  <input
                    value={exLog.sets.join(", ")}
                    onChange={e => updateExLog(ex.name, "sets", e.target.value.split(",").map(s=>s.trim()))}
                    placeholder="e.g. 80, 87.5, 95"
                    className="w-full bg-zinc-800/80 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="text-zinc-600 text-xs block mb-1">Actual reps / set</label>
                  <input
                    value={exLog.reps.join(", ")}
                    onChange={e => updateExLog(ex.name, "reps", e.target.value.split(",").map(s=>s.trim()))}
                    placeholder="e.g. 5, 5, 5"
                    className="w-full bg-zinc-800/80 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>
              <div className="mt-2">
                <input
                  value={exLog.notes}
                  onChange={e => updateExLog(ex.name, "notes", e.target.value)}
                  placeholder="Notes (RIR, feel, load, etc.)"
                  className="w-full bg-zinc-800/80 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Settings View ─────────────────────────────────────────────────────────────
function SettingsView({ data, update }:{
  data: AppData; update: (fn:(d:AppData)=>AppData)=>void;
}) {
  const [tmInputs, setTmInputs] = useState<Record<Lift,string>>({
    "Incline Press": String(data.trainingMaxes["Incline Press"]),
    OHP: String(data.trainingMaxes.OHP),
    Squat: String(data.trainingMaxes.Squat),
    Deadlift: String(data.trainingMaxes.Deadlift),
  });

  function saveTMs() {
    update(d => {
      (["Incline Press","OHP","Squat","Deadlift"] as Lift[]).forEach(l => {
        const v = parseFloat(tmInputs[l]);
        if (!isNaN(v) && v > 0) d.trainingMaxes[l] = v;
      });
      return d;
    });
    alert("Training maxes saved!");
  }

  function resetAll() {
    if (confirm("Reset ALL data? This cannot be undone.")) {
      update(() => ({ ...DEFAULT_DATA, weekLogs:{} }));
      setTmInputs({
        "Incline Press": String(DEFAULT_DATA.trainingMaxes["Incline Press"]),
        OHP: String(DEFAULT_DATA.trainingMaxes.OHP),
        Squat: String(DEFAULT_DATA.trainingMaxes.Squat),
        Deadlift: String(DEFAULT_DATA.trainingMaxes.Deadlift),
      });
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "ppl-tracker-backup.json"; a.click();
  }

  function importData(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string);
        update(() => ({ ...DEFAULT_DATA, ...imported }));
        setTmInputs({
          "Incline Press": String(imported.trainingMaxes?.["Incline Press"] || 80),
          OHP: String(imported.trainingMaxes?.OHP || 60),
          Squat: String(imported.trainingMaxes?.Squat || 120),
          Deadlift: String(imported.trainingMaxes?.Deadlift || 150),
        });
        alert("Data imported!");
      } catch { alert("Invalid file."); }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-8 max-w-lg">
      <div>
        <h1 className="text-xl font-bold mb-1">Settings</h1>
        <p className="text-zinc-500 text-sm">All data is saved locally in your browser.</p>
      </div>

      {/* Training Maxes */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4">
        <h3 className="text-zinc-400 text-xs tracking-widest uppercase">Training Maxes</h3>
        {(["Incline Press","OHP","Squat","Deadlift"] as Lift[]).map(lift => (
          <div key={lift} className="flex items-center gap-4">
            <label className="text-zinc-300 text-sm w-32 shrink-0">{lift}</label>
            <div className="flex items-center gap-2 flex-1">
              <input
                type="number" step="2.5" min="0"
                value={tmInputs[lift]}
                onChange={e => setTmInputs(p => ({...p, [lift]: e.target.value}))}
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-amber-500"
              />
              <span className="text-zinc-600 text-sm">kg</span>
            </div>
            <span className="text-zinc-600 text-xs shrink-0">+{TM_INCREMENTS[lift]}/cycle</span>
          </div>
        ))}
        <button onClick={saveTMs}
          className="bg-amber-400 text-black font-bold px-4 py-2 rounded text-sm hover:bg-amber-300 transition-colors">
          Save TMs
        </button>
      </div>

      {/* Current TM preview */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3">
        <h3 className="text-zinc-400 text-xs tracking-widest uppercase">Working Weights Preview (current TMs)</h3>
        {(["Incline Press","OHP","Squat","Deadlift"] as Lift[]).map(lift => {
          const tm = data.trainingMaxes[lift];
          return (
            <div key={lift}>
              <div className="text-zinc-400 text-xs mb-1">{lift} (TM: {tm} kg)</div>
              <div className="flex gap-2 flex-wrap">
                {[65,75,85].map(pct => (
                  <span key={pct} className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-amber-300">
                    {pct}% → {round(tm*pct/100)} kg
                  </span>
                ))}
                <span className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-emerald-300">
                  FSL 65% → {round(tm*0.65)} kg
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Data management */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3">
        <h3 className="text-zinc-400 text-xs tracking-widest uppercase">Data Management</h3>
        <div className="flex gap-3 flex-wrap">
          <button onClick={exportData}
            className="bg-zinc-700 text-zinc-200 px-4 py-2 rounded text-sm hover:bg-zinc-600 transition-colors">
            Export Backup
          </button>
          <label className="bg-zinc-700 text-zinc-200 px-4 py-2 rounded text-sm hover:bg-zinc-600 transition-colors cursor-pointer">
            Import Backup
            <input type="file" accept=".json" className="hidden" onChange={importData} />
          </label>
          <button onClick={resetAll}
            className="bg-red-900/60 text-red-400 border border-red-800 px-4 py-2 rounded text-sm hover:bg-red-900 transition-colors">
            Reset All Data
          </button>
        </div>
        <p className="text-zinc-600 text-xs">Export a JSON backup before resetting. Import restores all logs and TMs.</p>
      </div>

      {/* About */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-2">
        <h3 className="text-zinc-400 text-xs tracking-widest uppercase">About</h3>
        <p className="text-zinc-500 text-sm">PPL 5&apos;s PRO + FSL — 12-Week Post-Japan Cut/Recomp Strength Rebuild</p>
        <p className="text-zinc-600 text-xs">All data stored locally in your browser. No server, no account needed.</p>
        <p className="text-zinc-600 text-xs">Deploy free on <a href="https://vercel.com" className="text-amber-500 hover:underline" target="_blank">Vercel</a> — see README for instructions.</p>
      </div>
    </div>
  );
}
