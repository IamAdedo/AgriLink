"use client";

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createPromotion, togglePromotionActive } from '@/lib/actions/admin';
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function AdminPromotions() {
  const isMobile = useMediaQuery('(max-width: 640px)');
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [minBasketValue, setMinBasketValue] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('promotions')
        .select('*')
        .order('created_at', { ascending: false });
      setPromotions(data || []);
    } catch (err) {
      console.error('Failed to load promotions:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code || !discountValue) return;
    setSubmitting(true);
    try {
      const { error } = await createPromotion({
        code,
        discount_type: discountType,
        discount_value: parseFloat(discountValue),
        min_basket_value: minBasketValue ? parseFloat(minBasketValue) : 0,
        expires_at: expiresAt || null,
      });
      if (!error) {
        setCode('');
        setDiscountType('percentage');
        setDiscountValue('');
        setMinBasketValue('');
        setExpiresAt('');
        setShowForm(false);
        loadData();
      }
    } catch (err) {
      console.error('Failed to create promotion:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (promoId, currentActive) => {
    setTogglingId(promoId);
    try {
      const { error } = await togglePromotionActive(promoId, !currentActive);
      if (!error) {
        setPromotions(prev =>
          prev.map(p => p.id === promoId ? { ...p, is_active: !currentActive } : p)
        );
      }
    } catch (err) {
      console.error('Failed to toggle promotion:', err);
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <div style={spinnerWrapStyle}>
            <div style={spinnerStyle}></div>
          </div>
          <p style={emptyTextStyle}>Loading promotions...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerRowStyle}>
        <div>
          <h2 style={titleStyle}>Promotion Management</h2>
          <span style={subtitleStyle}>{promotions.length} promotion{promotions.length !== 1 ? 's' : ''} configured</span>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={addBtnStyle}>
          {showForm ? 'Close Form' : '+ New Promotion'}
        </button>
      </div>

      {/* Create Promotion Form */}
      {showForm && (
        <form onSubmit={handleCreate} style={formStyle} className="premium-card">
          <h3 style={formTitleStyle}>Create Promotion</h3>

          <div style={formRowStyle}>
            <label style={labelStyle}>Promo Code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. HARVEST20"
              required
              style={inputStyle}
            />
          </div>

          <div style={{ ...gridFormStyle, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
            <div style={formRowStyle}>
              <label style={labelStyle}>Discount Type</label>
              <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} style={selectStyle}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₦)</option>
              </select>
            </div>
            <div style={formRowStyle}>
              <label style={labelStyle}>{discountType === 'percentage' ? 'Discount %' : 'Discount Amount'}</label>
              <input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === 'percentage' ? 'e.g. 20' : 'e.g. 500'}
                required
                min="0"
                step="0.5"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ ...gridFormStyle, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
            <div style={formRowStyle}>
              <label style={labelStyle}>Minimum Basket Value (₦)</label>
              <input
                type="number"
                value={minBasketValue}
                onChange={(e) => setMinBasketValue(e.target.value)}
                placeholder="e.g. 5000"
                min="0"
                style={inputStyle}
              />
            </div>
            <div style={formRowStyle}>
              <label style={labelStyle}>Expires At</label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} style={{
            ...submitBtnStyle,
            opacity: submitting ? 0.6 : 1
          }}>
            {submitting ? 'Creating...' : 'Create Promotion'}
          </button>
        </form>
      )}

      {/* Promotions List */}
      {promotions.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>No promotions created yet.</p>
        </div>
      ) : (
        <div style={listStyle}>
          {promotions.map(p => (
            <div key={p.id} style={promoCardStyle} className="premium-card">
              <div style={promoHeaderStyle}>
                <div style={promoInfoStyle}>
                  <div style={codeRowStyle}>
                    <span style={codeStyle}>{p.code}</span>
                    <span style={{
                      ...typePillStyle,
                      backgroundColor: p.discount_type === 'percentage' ? 'var(--primary-light)' : 'var(--accent-light)',
                      color: p.discount_type === 'percentage' ? 'var(--primary)' : 'var(--accent)'
                    }}>
                      {p.discount_type === 'percentage' ? `${p.discount_value}% off` : `₦${p.discount_value.toLocaleString()} off`}
                    </span>
                  </div>
                  <span style={metaStyle}>
                    {p.min_basket_value > 0 ? `Min. basket: ₦${p.min_basket_value.toLocaleString()}` : 'No minimum basket'}
                  </span>
                  {p.expires_at && (
                    <span style={expiryStyle}>
                      Expires: {new Date(p.expires_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <span style={{
                  ...activePillStyle,
                  backgroundColor: p.is_active ? 'var(--accent-light)' : 'var(--background)',
                  color: p.is_active ? 'var(--accent)' : 'var(--muted)'
                }}>
                  {p.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div style={toggleRowStyle}>
                <span style={toggleLabelStyle}>
                  {p.is_active ? 'Visible to customers' : 'Hidden from customers'}
                </span>
                <button
                  onClick={() => handleToggle(p.id, p.is_active)}
                  disabled={togglingId === p.id}
                  style={{
                    ...toggleBtnStyle,
                    backgroundColor: p.is_active ? 'var(--status-cancelled)' : 'var(--accent)',
                    opacity: togglingId === p.id ? 0.5 : 1
                  }}
                >
                  {togglingId === p.id ? 'Saving...' : p.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const containerStyle = {
  padding: '85px 16px 85px 16px',
  maxWidth: '800px',
  margin: '0 auto',
  animation: 'fadeInUp 0.4s ease-out'
};

const headerRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '20px'
};

const titleStyle = {
  fontSize: '20px',
  fontWeight: '800',
  color: 'var(--foreground)',
  letterSpacing: '-0.02em'
};

const subtitleStyle = {
  fontSize: '12px',
  color: 'var(--muted)',
  fontWeight: '500',
  display: 'block',
  marginTop: '4px'
};

const addBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '8px 16px',
  borderRadius: '20px',
  fontSize: '12px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  boxShadow: 'var(--shadow-sm)',
  flexShrink: 0
};

const spinnerWrapStyle = {
  display: 'flex',
  justifyContent: 'center'
};

const spinnerStyle = {
  width: '32px',
  height: '32px',
  border: '3px solid var(--border)',
  borderTopColor: 'var(--primary)',
  borderRadius: '50%',
  animation: 'pulse 1s infinite linear'
};

const emptyCardStyle = {
  padding: '40px 16px',
  backgroundColor: 'white',
  textAlign: 'center'
};

const emptyTextStyle = {
  fontSize: '13px',
  color: 'var(--muted)',
  fontStyle: 'italic',
  marginTop: '12px'
};

const formStyle = {
  backgroundColor: 'white',
  padding: '20px',
  marginBottom: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '14px',
  animation: 'scaleIn 0.2s ease-out'
};

const formTitleStyle = {
  fontSize: '15px',
  fontWeight: '800',
  color: 'var(--primary)',
  marginBottom: '4px'
};

const formRowStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const gridFormStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '12px'
};

const labelStyle = {
  fontSize: '11px',
  fontWeight: '700',
  color: 'var(--muted)'
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontSize: '13px',
  backgroundColor: 'var(--background)'
};

const selectStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontSize: '13px',
  backgroundColor: 'var(--background)',
  cursor: 'pointer'
};

const submitBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '12px',
  borderRadius: '24px',
  fontWeight: '800',
  fontSize: '13px',
  cursor: 'pointer',
  border: 'none',
  marginTop: '8px',
  boxShadow: 'var(--shadow-sm)'
};

const listStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const promoCardStyle = {
  backgroundColor: 'white',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const promoHeaderStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '12px'
};

const promoInfoStyle = {
  flex: 1
};

const codeRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'wrap'
};

const codeStyle = {
  fontSize: '15px',
  fontWeight: '800',
  color: 'var(--foreground)',
  letterSpacing: '0.05em'
};

const typePillStyle = {
  fontSize: '10px',
  fontWeight: '700',
  padding: '3px 8px',
  borderRadius: '10px'
};

const metaStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  display: 'block',
  marginTop: '4px'
};

const expiryStyle = {
  fontSize: '10px',
  color: 'var(--status-pending)',
  fontWeight: '600',
  display: 'block',
  marginTop: '2px'
};

const activePillStyle = {
  fontSize: '10px',
  fontWeight: '700',
  padding: '3px 10px',
  borderRadius: 'var(--radius-full)',
  whiteSpace: 'nowrap',
  flexShrink: 0
};

const toggleRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderTop: '1px solid var(--border)',
  paddingTop: '10px'
};

const toggleLabelStyle = {
  fontSize: '11px',
  color: 'var(--muted)'
};

const toggleBtnStyle = {
  color: 'white',
  padding: '6px 14px',
  borderRadius: '14px',
  fontSize: '11px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  boxShadow: 'var(--shadow-sm)',
  transition: 'all 0.2s'
};
