import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { sweetsService } from '../services/sweets.service';
import type { Sweet } from '../services/sweets.service';
import SweetCard from '../components/SweetCard';
import AddSweetModal from '../components/AddSweetModal';
import EditSweetModal from '../components/EditSweetModal';
import RestockModal from '../components/RestockModal';

const Dashboard: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [restockingSweet, setRestockingSweet] = useState<Sweet | null>(null);

  useEffect(() => {
    loadSweets();
  }, []);

  const loadSweets = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await sweetsService.getAll();
      setSweets(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load sweets');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError('');
      const params: any = {};
      if (searchName) params.name = searchName;
      if (searchCategory) params.category = searchCategory;
      if (minPrice) params.minPrice = parseFloat(minPrice);
      if (maxPrice) params.maxPrice = parseFloat(maxPrice);

      const data = Object.keys(params).length > 0
        ? await sweetsService.search(params)
        : await sweetsService.getAll();
      
      setSweets(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchName('');
    setSearchCategory('');
    setMinPrice('');
    setMaxPrice('');
    loadSweets();
  };

  const handlePurchase = async (id: string) => {
    try {
      await sweetsService.purchase(id);
      setSuccess('🎉 Sweet purchased successfully!');
      loadSweets();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Purchase failed');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this sweet?')) return;

    try {
      await sweetsService.delete(id);
      setSuccess('Sweet deleted successfully!');
      loadSweets();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Delete failed');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    setSuccess('🍬 Sweet added successfully!');
    loadSweets();
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleEditSuccess = () => {
    setEditingSweet(null);
    setSuccess('Sweet updated successfully!');
    loadSweets();
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRestockSuccess = () => {
    setRestockingSweet(null);
    setSuccess('📦 Sweet restocked successfully!');
    loadSweets();
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Sweet Shop</h1>
          {user && (
            <div className="user-info" style={{ marginTop: '8px' }}>
              <span style={{ color: '#718096', fontSize: '0.9rem' }}>
                {user.email}
              </span>
              <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>
          )}
        </div>
        <div className="header-actions">
          {isAdmin && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              ✨ Add Sweet
            </button>
          )}
          <button onClick={logout} className="btn-secondary">
            Sign Out
          </button>
        </div>
      </header>

      {error && <div className="alert alert-error">⚠️ {error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="search-section">
        <h2>Search Sweets</h2>
        <div className="search-form">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <input
            type="text"
            placeholder="Category..."
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <input
            type="number"
            placeholder="Min price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onKeyPress={handleKeyPress}
            step="0.01"
            min="0"
          />
          <input
            type="number"
            placeholder="Max price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onKeyPress={handleKeyPress}
            step="0.01"
            min="0"
          />
          <button onClick={handleSearch} className="btn-primary">
            Search
          </button>
          <button onClick={clearSearch} className="btn-secondary">
            Clear
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading delicious sweets...</div>
      ) : sweets.length === 0 ? (
        <div className="empty-state">
          No sweets found. {isAdmin && 'Add some delicious treats!'}
        </div>
      ) : (
        <div className="sweets-grid">
          {sweets.map((sweet) => (
            <SweetCard
              key={sweet.id}
              sweet={sweet}
              onPurchase={handlePurchase}
              onDelete={isAdmin ? handleDelete : undefined}
              onEdit={isAdmin ? () => setEditingSweet(sweet) : undefined}
              onRestock={isAdmin ? () => setRestockingSweet(sweet) : undefined}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddSweetModal
          onClose={() => setShowAddModal(false)}
          onSuccess={handleAddSuccess}
        />
      )}

      {editingSweet && (
        <EditSweetModal
          sweet={editingSweet}
          onClose={() => setEditingSweet(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {restockingSweet && (
        <RestockModal
          sweet={restockingSweet}
          onClose={() => setRestockingSweet(null)}
          onSuccess={handleRestockSuccess}
        />
      )}
    </div>
  );
};

export default Dashboard;
