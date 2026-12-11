import React, { useState } from 'react';
import { theme } from './src/theme';

const SymptomLogger = ({ symptoms, setSymptoms }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'new',
    date: new Date().toISOString().split('T')[0],
    mood: 'Neutral',
    severity: 'Moderate',
    notes: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loggedMessage, setLoggedMessage] = useState('');

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'Severe': return { backgroundColor: '#FFEBEE', color: '#C62828', border: '1px solid #FFCDD2' };
      case 'Moderate': return { backgroundColor: '#FFF3E0', color: '#EF6C00', border: '1px solid #FFE0B2' };
      case 'Low': return { backgroundColor: '#E8F5E9', color: '#2E7D32', border: '1px solid #C8E6C9' };
      default: return { backgroundColor: '#F5F5F5', color: '#616161', border: '1px solid #E0E0E0' };
    }
  };

  const filteredSymptoms = symptoms.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (item.notes || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStart = !startDate || item.date >= startDate;
    const matchesEnd = !endDate || item.date <= endDate;
    return matchesSearch && matchesStart && matchesEnd;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSymptoms([{ ...formData, name: formData.name.trim() }, ...symptoms]);
    setFormData({
      name: '',
      type: 'new',
      date: new Date().toISOString().split('T')[0],
      mood: 'Neutral',
      severity: 'Moderate',
      notes: ''
    });
    setLoggedMessage('Symptom logged.');
  };

  return (
    <div style={{
      background: '#CCE5FF',
      padding: '20px',
      borderRadius: theme.borderRadius,
      boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
    }}>
      <h3 style={{ color: theme.colors.accentBlue }}>Symptom Log</h3>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="symptom-type">Type</label>
            <select
              id="symptom-type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              style={inputStyle}
            >
              <option value="new">New Symptom</option>
              <option value="old">Old Symptom</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="symptom-date">Date</label>
            <input
              id="symptom-date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div className="form-field">
            <label htmlFor="symptom-severity">Severity</label>
            <select
              id="symptom-severity"
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
              style={inputStyle}
            >
              <option value="Low">Low Severity</option>
              <option value="Moderate">Moderate Severity</option>
              <option value="Severe">Severe Severity</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="symptom-mood">Mood</label>
            <select
              id="symptom-mood"
              value={formData.mood}
              onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
              style={inputStyle}
            >
              <option value="Happy">Mood: Happy 😊</option>
              <option value="Good">Mood: Good 🙂</option>
              <option value="Neutral">Mood: Neutral 😐</option>
              <option value="Sad">Mood: Sad 😔</option>
              <option value="Anxious">Mood: Anxious 😰</option>
              <option value="Angry">Mood: Angry 😠</option>
            </select>
          </div>
          <div className="form-field form-field-wide">
            <label htmlFor="symptom-name">Symptom name</label>
            <input
              id="symptom-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={inputStyle}
              placeholder="Symptom name (e.g. Brain Fog, Fatigue)"
              required
            />
          </div>
        </div>
        <div className="form-field" style={{ flex: '1 1 100%' }}>
          <label htmlFor="symptom-notes">How you&apos;re feeling</label>
          <textarea
            id="symptom-notes"
            placeholder="Describe how you're feeling..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
          />
        </div>
        <button type="submit" style={{
          backgroundColor: theme.colors.accentBlue,
          color: 'white',
          border: 'none',
          padding: '12px',
          borderRadius: '10px',
          cursor: 'pointer',
          fontWeight: 'bold',
          minHeight: '44px'
        }}>
          Log Symptom
        </button>
        {loggedMessage && (
          <div className="inline-status success" role="status">{loggedMessage}</div>
        )}
      </form>

      <div style={{ marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="text"
          placeholder="Search symptoms..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ ...inputStyle, width: '100%' }}
          aria-label="Search symptoms"
        />
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '140px' }}>
            <label style={{ fontSize: '0.75rem', color: '#555', display: 'block', marginBottom: '4px' }}>From:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ ...inputStyle, width: '100%', padding: '8px' }}
              aria-label="Filter from date"
            />
          </div>
          <div style={{ flex: 1, minWidth: '140px' }}>
            <label style={{ fontSize: '0.75rem', color: '#555', display: 'block', marginBottom: '4px' }}>To:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ ...inputStyle, width: '100%', padding: '8px' }}
              aria-label="Filter to date"
            />
          </div>
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => { setStartDate(''); setEndDate(''); }}
              style={{ alignSelf: 'flex-end', padding: '8px', fontSize: '0.85rem', color: theme.colors.accentBlue, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Reset dates
            </button>
          )}
        </div>
      </div>

      <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
        {filteredSymptoms.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', fontSize: '0.9rem' }}>
            {symptoms.length === 0 ? "No symptoms recorded yet." : "No matching symptoms found."}
          </p>
        ) : (
          filteredSymptoms.map((item, idx) => (
            <div key={idx} style={{
              padding: '12px 0',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: '500', color: theme.colors.textDark }}>{item.name}</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    ...getSeverityStyle(item.severity || 'Moderate')
                  }}>
                    {item.severity || 'Moderate'}
                  </span>
                  <span style={{
                    fontSize: '0.75rem',
                    color: item.type === 'new' ? theme.colors.accentBlue : '#666',
                    background: item.type === 'new' ? theme.colors.primaryBlue : '#f5f5f5',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    textTransform: 'capitalize'
                  }}>
                    {item.type}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#777' }}>
                <span>{item.date}</span>
                <span>Mood: {item.mood || 'Neutral'}</span>
              </div>
              {item.notes && <p style={{ fontSize: '0.85rem', color: '#555', marginTop: '4px' }}>{item.notes}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const inputStyle = {
  padding: '12px',
  borderRadius: '10px',
  border: '1px solid #9db8d2',
  fontSize: '1rem',
  fontFamily: 'inherit',
  backgroundColor: '#fff',
  width: '100%',
  boxSizing: 'border-box'
};

export default SymptomLogger;
