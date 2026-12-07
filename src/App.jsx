import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const STORAGE_KEY = "healthAndFitness";
const CHART_COLORS = ["#557b65", "#e7a27b"];

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value, options = { month: "short", day: "numeric" }) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, options);
}

function Icon({ name, size = 20 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "plus") {
    return <svg {...props}><path d="M12 5v14M5 12h14" /></svg>;
  }
  if (name === "edit") {
    return <svg {...props}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>;
  }
  if (name === "delete") {
    return <svg {...props}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
  }
  if (name === "calendar") {
    return <svg {...props}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
  }
  return <svg {...props}><path d="M12 22c4.4 0 7-3 7-7 0-3-1.6-5.3-4-7-.2 2-1.4 3-2 3-1-3-2.7-5-5-7 0 3-1 4.7-2 6.5C5 12.2 5 13.5 5 15c0 4 2.7 7 7 7Z" /><path d="M12 22c-1.7 0-3-1.3-3-3 0-1.5 1-2.7 2-4 1 1.3 2 2.5 2 4 0 1.7-.5 3-1 3Z" /></svg>;
}

function HealthModal({ mode, record, onClose, onSave }) {
  const firstFieldRef = useRef(null);
  const dialogRef = useRef(null);
  const [values, setValues] = useState({
    date: record?.date ?? localDateString(new Date()),
    intake: record?.intake ?? "",
    burned: record?.burned ?? "",
    description: record?.description ?? "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const previousActiveElement = document.activeElement;
    firstFieldRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusableElements = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) {
        event.preventDefault();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previousActiveElement instanceof HTMLElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, [onClose]);

  function update(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    const intake = Number(values.intake);
    const burned = Number(values.burned);
    if (!values.date || values.intake === "" || values.burned === "") {
      setError("Please enter a date and both calorie amounts.");
      return;
    }
    if (!Number.isFinite(intake) || !Number.isFinite(burned) || intake < 0 || burned < 0) {
      setError("Calorie amounts must be valid non-negative numbers.");
      return;
    }

    onSave({
      date: values.date,
      intake,
      burned,
      description: values.description.trim(),
    });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{mode === "edit" ? "UPDATE YOUR ENTRY" : "A LITTLE EVERY DAY"}</span>
            <h2 id="modal-title">
              {mode === "edit" ? "Let's see what you want to change!" : "Add Data"}
            </h2>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Close form">
            ×
          </button>
        </div>
        <form onSubmit={submit}>
          <label className="field">
            Date
            <input ref={firstFieldRef} name="date" type="date" value={values.date} onChange={update} required />
          </label>
          <div className="form-grid">
            <label className="field">
              Calories Intake
              <input
                name="intake"
                type="number"
                min="0"
                step="1"
                placeholder="Enter Today's Calorie Intake"
                value={values.intake}
                onChange={update}
                required
              />
            </label>
            <label className="field">
              Calories Burned
              <input
                name="burned"
                type="number"
                min="0"
                step="1"
                placeholder="Enter Today's Calorie Burned"
                value={values.burned}
                onChange={update}
                required
              />
            </label>
          </div>
          <label className="field">
            Short Description
            <input
              name="description"
              type="text"
              placeholder="Enter a short description"
              value={values.description}
              onChange={update}
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit">Submit</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [records, setRecords] = useState([]);
  const [ready, setReady] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState("add");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
          throw new Error("Saved health data is not a list.");
        }
        setRecords(parsed);
      }
    } catch (error) {
      setStorageError(`Could not load saved data: ${error.message}`);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      setStorageError("");
    } catch (error) {
      setStorageError(`Could not save your data: ${error.message}`);
    }
  }, [records, ready]);

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => b.date.localeCompare(a.date)),
    [records],
  );
  const recentRecords = sortedRecords.slice(0, 5);
  const totals = useMemo(
    () => records.reduce(
      (sum, record) => ({
        intake: sum.intake + Number(record.intake || 0),
        burned: sum.burned + Number(record.burned || 0),
      }),
      { intake: 0, burned: 0 },
    ),
    [records],
  );

  const weeklyData = useMemo(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    start.setDate(start.getDate() - 6);
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return {
        key: localDateString(date),
        day: date.toLocaleDateString(undefined, { weekday: "short" }),
        intake: 0,
        burned: 0,
      };
    });
    const dayByDate = new Map(days.map((day) => [day.key, day]));
    records.forEach((record) => {
      const day = dayByDate.get(record.date);
      if (day) {
        day.intake += Number(record.intake || 0);
        day.burned += Number(record.burned || 0);
      }
    });
    return days;
  }, [records]);

  function openAdd() {
    setMode("add");
    setSelectedRecord(null);
    setModalOpen(true);
  }

  function openEdit(record) {
    setMode("edit");
    setSelectedRecord(record);
    setModalOpen(true);
  }

  function saveRecord(values) {
    if (mode === "edit" && selectedRecord) {
      setRecords((current) =>
        current.map((record) =>
          record.id === selectedRecord.id ? { ...record, ...values } : record,
        ),
      );
    } else {
      setRecords((current) => [
        ...current,
        {
          ...values,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        },
      ]);
    }
    setModalOpen(false);
    setSelectedRecord(null);
  }

  function deleteRecord(id) {
    if (window.confirm("Delete this health record? This cannot be undone.")) {
      setRecords((current) => current.filter((record) => record.id !== id));
    }
  }

  const pieData = [
    { name: "Calories intake", value: totals.intake },
    { name: "Calories burned", value: totals.burned },
  ];
  const hasPieData = totals.intake + totals.burned > 0;
  const emptyPieData = [{ name: "No data yet", value: 1 }];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Health and Fitness Tracker home">
          <span className="brand-mark"><Icon name="flame" size={23} /></span>
          <span>wellnest<span className="brand-dot">.</span></span>
        </a>
        <div className="sidebar-label">YOUR SPACE</div>
        <nav aria-label="Main navigation">
          <a className="nav-link active" href="#overview">Overview</a>
          <a className="nav-link" href="#recent">Daily log</a>
        </nav>
        <div className="sidebar-note">
          <span className="note-spark">✳</span>
          <p>Small steps add up.</p>
          <span>Keep showing up for yourself.</span>
        </div>
        <div className="sidebar-foot"><span className="status-dot" />Your data stays on this device</div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">MY HEALTH <span>/</span> OVERVIEW</div>
          <div className="today-pill">
            <Icon name="calendar" size={16} />
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <span className="eyebrow">YOUR PERSONAL HEALTH DASHBOARD</span>
            <h1>Health And Fitness Tracker</h1>
            <p className="welcome-copy">A clearer picture of your everyday wellbeing.</p>
          </div>
          <button className="button button-primary add-button" type="button" onClick={openAdd}>
            <Icon name="plus" size={18} />Add data
          </button>
        </section>

        {storageError && <p className="storage-error" role="alert">{storageError}</p>}

        <section className="summary-grid" aria-label="Health summary">
          <article className="summary-card">
            <div className="summary-icon intake-icon"><Icon name="flame" /></div>
            <div>
              <span className="summary-label">TOTAL CALORIES IN</span>
              <strong>{totals.intake.toLocaleString()} <small>kcal</small></strong>
              <span className="summary-foot">Across all your entries</span>
            </div>
          </article>
          <article className="summary-card">
            <div className="summary-icon burned-icon"><Icon name="flame" /></div>
            <div>
              <span className="summary-label">TOTAL CALORIES OUT</span>
              <strong>{totals.burned.toLocaleString()} <small>kcal</small></strong>
              <span className="summary-foot">Across all your entries</span>
            </div>
          </article>
          <article className="summary-card">
            <div className="summary-icon days-icon"><Icon name="calendar" /></div>
            <div>
              <span className="summary-label">DAYS TRACKED</span>
              <strong>{new Set(records.map((record) => record.date)).size} <small>days</small></strong>
              <span className="summary-foot">Every entry counts</span>
            </div>
          </article>
        </section>

        <section className="dashboard-grid">
          <article className="panel recent-panel" id="recent">
            <div className="panel-heading">
              <div><span className="eyebrow">YOUR LATEST ENTRIES</span><h2>Recent Health Statistics</h2></div>
              <span className="count-pill">{records.length} {records.length === 1 ? "entry" : "entries"}</span>
            </div>
            {recentRecords.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon name="calendar" size={24} /></div>
                <strong>Your health journey starts here</strong>
                <p>Add your first daily record to see your progress.</p>
                <button className="text-button" type="button" onClick={openAdd}>
                  Add your first entry <span>→</span>
                </button>
              </div>
            ) : (
              <div className="record-list">
                {recentRecords.map((record) => (
                  <article className="record-row" key={record.id}>
                    <div className="record-date">
                      <span className="record-date-day">{formatDate(record.date, { day: "2-digit" })}</span>
                      <span>{formatDate(record.date, { month: "short" })}</span>
                    </div>
                    <div className="record-main">
                      <strong>{record.description || "Daily health check-in"}</strong>
                      <span>{formatDate(record.date, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                    </div>
                    <div className="record-calories">
                      <span className="cal-in">↑ {Number(record.intake).toLocaleString()}</span>
                      <span className="cal-out">↓ {Number(record.burned).toLocaleString()}</span>
                    </div>
                    <div className="record-actions">
                      <button
                        className="icon-button"
                        type="button"
                        onClick={() => openEdit(record)}
                        aria-label={`Edit record from ${formatDate(record.date)}`}
                      >
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        className="icon-button delete-action"
                        type="button"
                        onClick={() => deleteRecord(record.id)}
                        aria-label={`Delete record from ${formatDate(record.date)}`}
                      >
                        <Icon name="delete" size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </article>

          <article className="panel overall-panel">
            <div className="panel-heading">
              <div><span className="eyebrow">THE BIG PICTURE</span><h2>Overall Data</h2></div>
              <span className="chart-period">ALL TIME</span>
            </div>
            <div className="pie-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={hasPieData ? pieData : emptyPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="69%"
                    outerRadius="88%"
                    paddingAngle={hasPieData ? 4 : 0}
                    stroke="none"
                  >
                    {(hasPieData ? pieData : emptyPieData).map((entry, index) => (
                      <Cell key={entry.name} fill={hasPieData ? CHART_COLORS[index] : "#e8ece6"} />
                    ))}
                  </Pie>
                  {hasPieData && <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} kcal`, ""]} />}
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-center">
                <strong>{(totals.intake + totals.burned).toLocaleString()}</strong>
                <span>TOTAL KCAL</span>
              </div>
            </div>
            <div className="legend">
              <div><span className="legend-dot intake-dot" /><span>Calories intake</span><strong>{totals.intake.toLocaleString()}</strong></div>
              <div><span className="legend-dot burned-dot" /><span>Calories burned</span><strong>{totals.burned.toLocaleString()}</strong></div>
            </div>
          </article>
        </section>

        {records.length > 0 && (
          <section className="panel weekly-panel">
            <div className="panel-heading">
              <div><span className="eyebrow">YOUR LAST 7 DAYS</span><h2>Weekly Health Trends</h2></div>
              <div className="chart-legend">
                <span><i className="legend-dot intake-dot" />Intake</span>
                <span><i className="legend-dot burned-dot" />Burned</span>
              </div>
            </div>
            <div className="bar-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 12, right: 12, left: -12, bottom: 0 }} barGap={5}>
                  <CartesianGrid vertical={false} stroke="#e9ede7" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#829087", fontSize: 12 }} dy={9} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#829087", fontSize: 12 }} width={48} />
                  <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} kcal`, ""]} />
                  <Bar dataKey="intake" name="Intake" fill={CHART_COLORS[0]} radius={[5, 5, 0, 0]} maxBarSize={24} />
                  <Bar dataKey="burned" name="Burned" fill={CHART_COLORS[1]} radius={[5, 5, 0, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}
        <footer className="page-footer">Made for steady progress, one day at a time.</footer>
      </main>

      {modalOpen && (
        <HealthModal
          key={`${mode}-${selectedRecord?.id ?? "new"}`}
          mode={mode}
          record={selectedRecord}
          onClose={() => {
            setModalOpen(false);
            setSelectedRecord(null);
          }}
          onSave={saveRecord}
        />
      )}
    </div>
  );
}

export default App;
