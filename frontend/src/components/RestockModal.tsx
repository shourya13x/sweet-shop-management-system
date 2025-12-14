import React, { useState } from 'react';
import { sweetsService } from '../services/sweets.service';
import type { Sweet } from '../services/sweets.service';

interface RestockModalProps {
  sweet: Sweet;
  onClose: () => void;
  onSuccess: () => void;
}

const QUICK_AMOUNTS = [5, 10, 25, 50, 100];

const RestockModal: React.FC<RestockModalProps> = ({ sweet, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState('10');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await sweetsService.restock(sweet.id, parseInt(quantity));
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to restock sweet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📦 Restock</h2>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
        
        <div style={{
          background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '24px',
          textAlign: 'center',
        }}>
          <h3 style={{ margin: 0, color: '#0369a1', fontSize: '1.3rem' }}>
            {sweet.name}
          </h3>
          <p style={{ margin: '8px 0 0', color: '#0c4a6e', fontSize: '0.95rem' }}>
            Current Stock: <strong>{sweet.quantity}</strong> units
          </p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Quick Add</label>
            <div style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
              marginTop: '8px',
            }}>
              {QUICK_AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setQuantity(amount.toString())}
                  style={{
                    padding: '10px 18px',
                    border: quantity === amount.toString() ? '2px solid #0284c7' : '2px solid #e2e8f0',
                    borderRadius: '8px',
                    background: quantity === amount.toString() ? '#e0f2fe' : '#fafafa',
                    color: quantity === amount.toString() ? '#0369a1' : '#64748b',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    width: 'auto',
                  }}
                >
                  +{amount}
                </button>
              ))}
            </div>
          </div>
          
          <div className="form-group">
            <label>Custom Amount</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter amount to add"
              required
            />
          </div>
          
          <div style={{
            background: '#f1f5f9',
            padding: '15px',
            borderRadius: '10px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{ color: '#64748b' }}>New Total Stock:</span>
            <span style={{ 
              fontWeight: '700', 
              fontSize: '1.2rem',
              color: '#059669',
            }}>
              {sweet.quantity + (parseInt(quantity) || 0)} units
            </span>
          </div>
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Restocking...' : '📦 Confirm Restock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RestockModal;
