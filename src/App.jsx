import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { CreditCard, Layout, Zap, Activity, ClipboardList, Heart, Wind } from 'lucide-react';
import treatLogo from './assets/treat-logo.png';
import VitalsTracker from '../VitalsTracker.jsx';
import MeditationTab from '../MeditationTab.jsx';
import SymptomLogger from '../SymptomLogger.jsx';
import MedicationsTable from '../MedicationsTable.jsx';
import AllergiesTable from '../AllergiesTable.jsx';
import LabsTable from '../LabsTable.jsx';
import AppointmentsTable from '../AppointmentsTable.jsx';
import NotesTable from '../NotesTable.jsx';
import MasterFileImport from '../MasterFileImport.jsx';
// Lazy-load the chart (it pulls in recharts, ~150KB) — it only renders on
// the Vitals tab, so it stays out of the first-load bundle.
const VitalsChart = lazy(() => import('../VitalsChart.jsx'));
import { theme } from './theme'; // Import theme
import './style.css';

// Lazy-load the report compiler (it pulls in jsPDF) so the first load stays
// light; it only renders on the AI Report tab.
const AIReportCompiler = lazy(() => import('../AIReportCompiler.jsx'));

// Persist a list in localStorage so a refresh or closed tab never wipes a
// user's health logs. Data stays on their own device only.
function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable — keep working in memory.
    }
  }, [key, value]);
  return [value, setValue];
}

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSubscribed, setIsSubscribed] = useState(() => localStorage.getItem('treat_ai_unlocked') === 'true');

  // Medical History State — persisted on this device.
  const [symptoms, setSymptoms] = usePersistentState('treat_symptoms', []);
  const [vitalsHistory, setVitalsHistory] = usePersistentState('treat_vitals', []);
  const [medications, setMedications] = usePersistentState('treat_medications', []);
  const [allergies, setAllergies] = usePersistentState('treat_allergies', []);
  const [appointments, setAppointments] = usePersistentState('treat_appointments', []);
  const [labs, setLabs] = usePersistentState('treat_labs', []);
  const [notes, setNotes] = usePersistentState('treat_notes', []);

  const handleImport = (data) => {
    if (data.medications) setMedications(prev => [...data.medications, ...prev]);
    if (data.allergies) setAllergies(prev => [...data.allergies, ...prev]);
    if (data.labs) setLabs(prev => [...data.labs, ...prev]);
    if (data.appointments) setAppointments(prev => [...data.appointments, ...prev]);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Layout },
    { id: 'logs', label: 'History', icon: ClipboardList },
    { id: 'vitals', label: 'Vitals', icon: Activity },
    { id: 'report', label: 'AI Report', icon: Zap },
    { id: 'mindfulness', label: 'Mindfulness', icon: Wind },
  ];

  return (
    <div className="app-container">
      <nav className="nav-menu" aria-label="Main navigation">
        <div className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingRight: '20px' }}>
          <img src={treatLogo} alt="treat logo" style={{ height: '44px', width: 'auto', display: 'block' }} />
          <span style={{ fontWeight: 'bold', color: '#2D3436', fontSize: '1.5rem', letterSpacing: '-0.5px' }}>treat</span>
        </div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav-item ${activeTab === id ? 'active' : ''}`}
            aria-current={activeTab === id ? 'page' : undefined}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={20} /> {label}
          </button>
        ))}
      </nav>

      {activeTab === 'dashboard' && (
        <div className="view-content">
          <header className="header">
            <h1 style={{ color: '#1A1C1E', margin: 0 }}>Patient Dashboard</h1>
            <div className="header-actions">
              <a href="https://cash.app/$Christina-Smith-910" target="_blank" rel="noopener noreferrer" className="btn" style={{ background: '#FFF0F3', borderColor: '#FFC2CE', color: '#D81B60', textDecoration: 'none' }}>
                <Heart size={18} fill="#FF4D6D" /> Support treat
              </a>
            </div>
          </header>

          <div className="dashboard-grid">
            <section className="card">
              <h3>Recent Logs</h3>
              {symptoms.length === 0 ? (
                <>
                  <p className="text-muted">No symptoms logged yet.</p>
                  <button type="button" className="btn btn-primary" onClick={() => setActiveTab('logs')}>Log a symptom</button>
                </>
              ) : (
                <ul>{symptoms.slice(0, 3).map((s, i) => <li key={i}>{s.name} - {s.date}</li>)}</ul>
              )}
            </section>
            <section className="card">
              <h3>Latest Vitals</h3>
              {vitalsHistory.length === 0 ? (
                <>
                  <p className="text-muted">No vitals recorded.</p>
                  <button type="button" className="btn btn-primary" onClick={() => setActiveTab('vitals')}>Log vitals</button>
                </>
              ) : (
                <>
                  <p>Last recorded: {vitalsHistory[0].timestamp}</p>
                  <button type="button" className="btn" onClick={() => setActiveTab('vitals')}>View trends</button>
                </>
              )}
            </section>
          </div>

          <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr' }}>
            <section className="card" style={{ textAlign: 'center' }}>
              <h3>Need a moment?</h3>
              <p className="text-muted">Guided breathing and silent meditation are one tap away.</p>
              <button type="button" className="btn" onClick={() => setActiveTab('mindfulness')}>Open Mindfulness Suite</button>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'mindfulness' && (
        <div className="view-content">
          <h1 style={{ color: '#1A1C1E' }}>Mindfulness Suite</h1>
          <p className="text-muted">Take a moment for yourself with guided breathing and meditation.</p>
          <MeditationTab />
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="view-content">
          <h1>Medical History</h1>
          <p className="text-muted">Log your medications, allergies, and symptoms for your records. Everything you enter is saved on this device.</p>
          <div style={{ display: 'grid', gap: '2rem' }}>
            <MasterFileImport onImport={handleImport} />
            <SymptomLogger symptoms={symptoms} setSymptoms={setSymptoms} />
            <NotesTable notes={notes} setNotes={setNotes} />
            <MedicationsTable medications={medications} setMedications={setMedications} />
            <AllergiesTable allergies={allergies} setAllergies={setAllergies} />
            <LabsTable labs={labs} />
            <AppointmentsTable appointments={appointments} />
          </div>
        </div>
      )}

      {activeTab === 'vitals' && (
        <div className="view-content">
          <h1>Vitals Tracker</h1>
          <p className="text-muted">Log oxygen, heart rate, blood pressure, and glucose. Entries are saved on this device and shown in the trend chart.</p>
          {vitalsHistory.length > 0 && (
            <Suspense fallback={<div className="chart-container" aria-hidden="true" />}>
              <VitalsChart data={vitalsHistory} />
            </Suspense>
          )}
          <VitalsTracker onLogVitals={(v) => setVitalsHistory([v, ...vitalsHistory])} />
        </div>
      )}

      {activeTab === 'report' && (
        <div className="view-content">
          <h1>AI Medical Report</h1>
          <section className="card">
            <Suspense fallback={<p className="text-muted">Loading the report compiler…</p>}>
              <AIReportCompiler
                symptoms={symptoms}
                vitalsHistory={vitalsHistory}
                medications={medications}
                allergies={allergies}
                appointments={appointments}
                labs={labs}
                notes={notes}
                isSubscribed={isSubscribed}
                setIsSubscribed={setIsSubscribed}
              />
            </Suspense>
          </section>
        </div>
      )}

      <footer className="app-footer">
        treat is not a diagnostic tool. Always consult a medical professional for clinical diagnosis and emergency care.
      </footer>
    </div>
  );
};

export default App;
