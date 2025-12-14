import React, { useState, useEffect } from 'react';
import { sweetsService } from '../services/sweets.service';
import type { Sweet } from '../services/sweets.service';

interface EditSweetModalProps {
  sweet: Sweet;
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORIES = [
  'Chocolate',
  'Candy',
  'Cake',
  'Cookie',
  'Pastry',
  'Ice Cream',
  'Dessert',
  'Traditional',
  'Other',
];

const EditSweetModal: React.FC<EditSweetModalProps> = ({ sweet, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(sweet.name);
    
    // Check if sweet's category is in predefined list
    if (CATEGORIES.includes(sweet.category)) {
      setCategory(sweet.category);
    } else {
      setCategory('Other');
      setCustomCategory(sweet.category);
    }
    
    const priceValue = typeof sweet.price === 'string' ? parseFloat(sweet.price) : sweet.price;
    setPrice(priceValue.toString());
    setQuantity(sweet.quantity.toString());
  }, [sweet]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const finalCategory = category === 'Other' ? customCategory : category;

    if (!finalCategory) {
      setError('Please select or enter a category');
      setLoading(false);
      return;
    }

    try {
      await sweetsService.update(sweet.id, {
        name,
        category: finalCategory,
        price: parseFloat(price),
        quantity: parseInt(quantity),
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update sweet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ Edit Sweet</h2>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Sweet Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '14px 18px',
                border: '2px solid #e2e8f0',
                borderRadius: '12px',
                fontSize: '1rem',
                background: '#fafafa',
                cursor: 'pointer',
              }}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          {category === 'Other' && (
            <div className="form-group">
              <label>Custom Category *</label>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter custom category"
                required
              />
            </div>
          )}
          
          <div className="form-group">
            <label>Price ($) *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Quantity *</label>
            <input
              type="number"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSweetModal;
