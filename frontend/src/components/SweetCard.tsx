import React from 'react';
import type { Sweet } from '../services/sweets.service';

interface SweetCardProps {
  sweet: Sweet;
  onPurchase: (id: string) => void;
  onDelete?: (id: string) => void;
  onEdit?: () => void;
  onRestock?: () => void;
}

const SweetCard: React.FC<SweetCardProps> = ({
  sweet,
  onPurchase,
  onDelete,
  onEdit,
  onRestock,
}) => {
  const price = typeof sweet.price === 'string' ? parseFloat(sweet.price) : sweet.price;
  const isOutOfStock = sweet.quantity === 0;
  const isLowStock = sweet.quantity > 0 && sweet.quantity <= 5;

  return (
    <div className="sweet-card">
      <div className="sweet-card-header">
        <h3>{sweet.name}</h3>
        <span className="category-badge">{sweet.category}</span>
      </div>
      <div className="sweet-card-body">
        <div className="sweet-info">
          <div className="price">${price.toFixed(2)}</div>
          <div className={`quantity ${isOutOfStock ? 'out-of-stock' : ''}`}>
            {isOutOfStock ? (
              '❌ Out of Stock'
            ) : isLowStock ? (
              <>⚠️ Low Stock: {sweet.quantity}</>
            ) : (
              <>📦 In Stock: {sweet.quantity}</>
            )}
          </div>
        </div>
        <div className="sweet-actions">
          <button
            onClick={() => onPurchase(sweet.id)}
            disabled={isOutOfStock}
            className="btn-purchase"
          >
            🛒 Buy
          </button>
          {onEdit && (
            <button onClick={onEdit} className="btn-edit">
              ✏️ Edit
            </button>
          )}
          {onRestock && (
            <button onClick={onRestock} className="btn-restock">
              📦 Restock
            </button>
          )}
          {onDelete && (
            <button onClick={() => onDelete(sweet.id)} className="btn-delete">
              🗑️ Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SweetCard;
