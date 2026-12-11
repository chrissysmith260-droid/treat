import React, { useRef, useState } from 'react';
import { theme } from './src/theme';
import { Upload, FileText } from 'lucide-react';

// Import a health-history file (JSON) and add its entries to the log.
// We only add what the file actually contains — no sample or placeholder
// records are ever inserted into a medical history.
const MasterFileImport = ({ onImport }) => {
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState(null); // { kind: 'success'|'info'|'error', text: string }

  const pick = (obj, keys) => {
    for (const k of keys) {
      if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
    }
    return '';
  };

  const normalize = (parsed) => {
    const data = { medications: [], allergies: [], labs: [], appointments: [] };
    const root = Array.isArray(parsed) ? { medications: parsed } : (parsed || {});
    const lists = {
      medications: root.medications || root.meds || root.drugs || [],
      allergies: root.allergies || root.allergy || [],
      labs: root.labs || root.labResults || root.results || [],
      appointments: root.appointments || root.visits || root.encounters || [],
    };
    data.medications = lists.medications.map(m => ({
      name: String(pick(m, ['name', 'medication', 'drug']) || 'Unknown medication'),
      dosage: String(pick(m, ['dosage', 'dose', 'strength']) || ''),
    }));
    data.allergies = lists.allergies.map(a => ({
      substance: String(pick(a, ['substance', 'allergen', 'name']) || 'Unknown'),
      reaction: String(pick(a, ['reaction', 'symptoms']) || ''),
      severity: String(pick(a, ['severity']) || 'Moderate'),
    }));
    data.labs = lists.labs.map(l => ({
      name: String(pick(l, ['name', 'test']) || 'Unknown lab'),
      value: String(pick(l, ['value', 'result']) || ''),
      unit: String(pick(l, ['unit']) || ''),
    }));
    data.appointments = lists.appointments.map(a => ({
      date: String(pick(a, ['date', 'when']) || ''),
      type: String(pick(a, ['type', 'visitType', 'reason']) || ''),
      notes: String(pick(a, ['notes', 'note', 'summary']) || ''),
    }));
    return data;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStatus(null);

    const name = file.name.toLowerCase();
    if (!name.endsWith('.json')) {
      setStatus({
        kind: 'info',
        text: `Automatic import isn't available for ${file.name} yet. MyChart / Epic exports in other formats can't be read automatically — please add your medications, allergies, labs, and appointments using the forms below.`,
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const data = normalize(parsed);
        const count = data.medications.length + data.allergies.length + data.labs.length + data.appointments.length;
        if (count === 0) {
          setStatus({
            kind: 'info',
            text: `We read ${file.name}, but it didn't contain any recognizable medications, allergies, labs, or appointments. Nothing was added — you can add entries with the forms below.`,
          });
        } else {
          onImport(data);
          setStatus({
            kind: 'success',
            text: `Imported ${count} entr${count === 1 ? 'y' : 'ies'} from ${file.name} (${data.medications.length} medications, ${data.allergies.length} allergies, ${data.labs.length} labs, ${data.appointments.length} appointments).`,
          });
        }
      } catch (err) {
        setStatus({
          kind: 'error',
          text: `We couldn't read ${file.name} as a health-history JSON file. Please check the file and try again, or add entries with the forms below.`,
        });
      }
      e.target.value = '';
    };
    reader.onerror = () => {
      setStatus({ kind: 'error', text: `We couldn't read ${file.name}. Please try again.` });
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div style={{
      background: '#E3F2FD',
      padding: '24px',
      borderRadius: theme.borderRadius,
      border: `2px dashed ${theme.colors.accentBlue}`,
      textAlign: 'center',
      marginBottom: '1rem'
    }}>
      <Upload size={32} color={theme.colors.accentBlue} style={{ marginBottom: '10px' }} />
      <h3 style={{ color: theme.colors.accentBlue, margin: '0 0 10px 0' }}>Import Health Records</h3>
      <p style={{ fontSize: '0.85rem', color: '#555', marginBottom: '15px', maxWidth: '480px', margin: '0 auto 15px auto' }}>
        Upload a health-history JSON file to add its medications, allergies, labs, and appointments to your log. Only entries actually in the file are added.
      </p>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileUpload}
        accept=".json"
        aria-label="Choose a health-history JSON file to import"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current.click()}
        style={{ backgroundColor: theme.colors.accentBlue, color: 'white', border: 'none', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px' }}
      >
        <FileText size={18} /> Select Health History File
      </button>
      {status && (
        <div className={`inline-status ${status.kind}`} role="status" style={{ textAlign: 'left', maxWidth: '520px', margin: '14px auto 0' }}>
          {status.text}
        </div>
      )}
    </div>
  );
};

export default MasterFileImport;
