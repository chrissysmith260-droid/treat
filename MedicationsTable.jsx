import React, { useState } from 'react';
import { theme } from './src/theme';
import { Edit2, Trash2, Check, X, Plus } from 'lucide-react';

const MedicationsTable = ({ medications, setMedications }) => {
  const [editingIndex, setEditingIndex] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDosage, setEditDosage] = useState('');
  const [confirmingIndex, setConfirmingIndex] = useState(null);

  const [newName, setNewName] = useState('');
  const [newDosage, setNewDosage] = useState('');

  const handleAdd = () => {
    if (!newName) return;
    setMedications([...medications, { name: newName, dosage: newDosage }]);
    setNewName('');
    setNewDosage('');
  };

  const handleStartEdit = (index) => {
    setEditingIndex(index);
    setEditName(medications[index].name);
    setEditDosage(medications[index].dosage);
  };

  const handleSaveEdit = (index) => {
    const updated = [...medications];
    updated[index] = { name: editName, dosage: editDosage };
    setMedications(updated);
    setEditingIndex(null);
  };

  const handleDelete = (index) => {
    const updated = medications.filter((_, i) => i !== index);
    setMedications(updated);
    setConfirmingIndex(null);
  };

  return (
    <div style={{ 
      background: '#CCE5FF', 
      padding: '20px', 
      borderRadius: theme.borderRadius, 
      boxShadow: '0 4px 6px rgba(0,0,0,0.05)' 
    }}>
      <h3 style={{ color: theme.colors.leafGreen, marginBottom: '15px' }}>Active Medications</h3>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          placeholder="Medication Name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          style={{ padding: '8px', borderRadius: '8px', border: '1px solid #ddd', flex: 1, backgroundColor: '#D1E9FF' }}
        />
        <input
          placeholder="Dosage"
          value={newDosage}
          onChange={(e) => setNewDosage(e.target.value)}
          style={{ padding: '8px', borderRadius: '8px', border: '1px solid #ddd', flex: 1, backgroundColor: '#D1E9FF' }}
        />
        <button onClick={handleAdd} aria-label="Add medication" style={{ background: theme.colors.leafGreen, border: 'none', color: 'white', borderRadius: '8px', padding: '8px', cursor: 'pointer', minWidth: '44px', minHeight: '44px' }}>
          <Plus size={20} />
        </button>
      </div>

      {medications.length > 0 && (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${theme.colors.primaryBlue}` }}>
              <th style={{ padding: '12px 10px', color: theme.colors.textDark, fontWeight: '600' }}>Medication Name</th>
              <th style={{ padding: '12px 10px', color: theme.colors.textDark, fontWeight: '600' }}>Dosage</th>
              <th style={{ padding: '12px 10px', color: theme.colors.textDark, fontWeight: '600', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {medications.map((med, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #f5f5f5' }}>
                <td style={{ padding: '12px 10px', color: theme.colors.textDark, fontWeight: 'bold' }}>
                  {editingIndex === index ? (
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} style={{ width: '100%', backgroundColor: '#D1E9FF' }} />
                  ) : med.name}
                </td>
                <td style={{ padding: '12px 10px', color: '#777' }}>
                  {editingIndex === index ? (
                    <input value={editDosage} onChange={(e) => setEditDosage(e.target.value)} style={{ width: '100%', backgroundColor: '#D1E9FF' }} />
                  ) : med.dosage}
                </td>
                <td style={{ padding: '12px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {editingIndex === index ? (
                    <>
                      <button type="button" aria-label="Save" onClick={() => handleSaveEdit(index)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}><Check size={18} color={theme.colors.leafGreen} /></button>
                      <button type="button" aria-label="Cancel edit" onClick={() => setEditingIndex(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}><X size={18} color={theme.colors.errorRed} /></button>
                    </>
                  ) : confirmingIndex === index ? (
                    <span style={{ fontSize: '0.8rem' }}>
                      Delete?{' '}
                      <button type="button" onClick={() => handleDelete(index)} style={{ background: theme.colors.errorRed, color: 'white', border: 'none', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: 'bold' }}>Yes</button>{' '}
                      <button type="button" onClick={() => setConfirmingIndex(null)} style={{ background: 'none', border: '1px solid #ccc', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}>No</button>
                    </span>
                  ) : (
                    <>
                      <button type="button" aria-label={`Edit ${med.name}`} onClick={() => handleStartEdit(index)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}><Edit2 size={18} color={theme.colors.accentBlue} /></button>
                      <button type="button" aria-label={`Delete ${med.name}`} onClick={() => setConfirmingIndex(index)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}><Trash2 size={18} color={theme.colors.errorRed} /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      {medications.length === 0 && (
        <p style={{ marginTop: '15px', fontSize: '0.85rem', color: '#666', fontStyle: 'italic' }}>
          No medications added yet. Add one above, or import a health-history file.
        </p>
      )}
    </div>
  );
};

export default MedicationsTable;