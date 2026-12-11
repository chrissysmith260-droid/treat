import React, { useState } from 'react';
import { theme } from './src/theme';

const VitalsTracker = ({ onLogVitals }) => {
  const [vitals, setVitals] = useState({ hr: '', bp: '', glucose: '', o2: '' });
  const [suggestion, setSuggestion] = useState('');
  const [loggedMessage, setLoggedMessage] = useState('');

  const checkVitals = (name, value) => {
    if (name === 'glucose' && value !== '' && Number(value) < 70) {
      setSuggestion("Your sugar is low. Have you eaten? Consider adding complex carbs or a small protein snack.");
    } else if (name === 'bp' && value.includes('/')) {
      const [sys] = value.split('/').map(Number);
      if (sys > 140 || sys < 90) {
        setSuggestion("Blood pressure fluctuation detected. Try stimulating the vagus nerve: splash cold water on your wrists, back of neck, or chest to help reset your nervous system.");
      } else {
        setSuggestion('');
      }
    } else {
      setSuggestion('');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setVitals({ ...vitals, [name]: value });
    setLoggedMessage('');
    checkVitals(name, value);
  };

  const handleLog = () => {
    if (vitals.hr || vitals.bp || vitals.glucose || vitals.o2) {
      onLogVitals({
        ...vitals,
        timestamp: new Date().toLocaleString()
      });
      setVitals({ hr: '', bp: '', glucose: '', o2: '' });
      setSuggestion('');
      setLoggedMessage('Vitals logged to history.');
    }
  };

  return (
    <div style={{ background: '#CCE5FF', padding: '20px', borderRadius: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
      <h3 style={{ color: theme.colors.accentBlue }}>Daily Vitals</h3>
      <div style={{ display: 'grid', gap: '10px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#555' }}>Oxygen saturation</span>
          <input type="number" name="o2" placeholder="Oxygen %" value={vitals.o2} onChange={handleChange} style={inputStyle} aria-label="Oxygen saturation percent" />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#555' }}>Heart rate</span>
          <input type="number" name="hr" placeholder="Heart Rate (BPM)" value={vitals.hr} onChange={handleChange} style={inputStyle} aria-label="Heart rate in beats per minute" />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#555' }}>Blood pressure</span>
          <input type="text" name="bp" placeholder="Blood Pressure (e.g. 120/80)" value={vitals.bp} onChange={handleChange} style={inputStyle} aria-label="Blood pressure, systolic over diastolic" />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#555' }}>Glucose</span>
          <input type="number" name="glucose" placeholder="Glucose (mg/dL)" value={vitals.glucose} onChange={handleChange} style={inputStyle} aria-label="Glucose in milligrams per deciliter" />
        </label>
      </div>

      <button
        onClick={handleLog}
        style={{
          marginTop: '10px',
          width: '100%',
          padding: '12px',
          backgroundColor: theme.colors.accentBlue,
          color: 'white',
          border: 'none',
          borderRadius: '10px',
          fontWeight: 'bold',
          cursor: 'pointer',
          minHeight: '44px'
        }}>Log Today&apos;s Vitals</button>

      {loggedMessage && (
        <div className="inline-status success" role="status">{loggedMessage}</div>
      )}

      {suggestion && (
        <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#B3D7FF', borderRadius: '10px', borderLeft: `5px solid ${theme.colors.leafGreen}` }}>
          <strong>Tip:</strong> {suggestion}
        </div>
      )}

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '0.8rem', color: '#555' }}>Unlock AI Medical Compiler for $5/mo</p>
        <a
          href="https://buy.stripe.com/3cI14o0yYghX9gmci11B600"
          style={{ textDecoration: 'none', color: 'white', backgroundColor: '#81C784', padding: '10px 20px', borderRadius: '20px', display: 'inline-block', fontWeight: 'bold' }}
        >
          Subscribe via Stripe
        </a>
      </div>
    </div>
  );
};

const inputStyle = {
  padding: '12px',
  borderRadius: '10px',
  border: '1px solid #9db8d2',
  fontSize: '1rem',
  backgroundColor: '#fff',
  width: '100%',
  boxSizing: 'border-box'
};

export default VitalsTracker;
