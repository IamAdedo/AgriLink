"use client";

import React, { useState, useEffect } from 'react';
import { getManagerProducts } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/client';

export default function ManagerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await getManagerProducts();
      setProducts(data);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleToggleAvailability = async (productId, currentStatus) => {
    setTogglingId(productId);
    try {
      const supabase = createClient();
      await supabase
        .from('products')
        .update({ is_available: !currentStatus })
        .eq('id', productId);
      setProducts(prev =>
        prev.map(p => p.id === productId ? { ...p, is_available: !p.is_available } : p)
      );
    } catch (err) {
      console.error('Failed to toggle product availability:', err);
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
          <p style={emptyTextStyle}>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Product Catalog</h2>
      <span style={subtitleStyle}>{products.length} product{products.length !== 1 ? 's' : ''} across all merchants</span>

      {products.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>No products listed yet.</p>
        </div>
      ) : (
        <div style={gridStyle}>
          {products.map(p => (
            <div key={p.id} style={productCardStyle} className="premium-card">
              <img
                src={p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=60'}
                alt={p.title}
                style={productImgStyle}
              />
              <div style={productInfoStyle}>
                <h4 style={productTitleStyle}>{p.title}</h4>
                <span style={merchantLabelStyle}>{p.merchantName}</span>
                <span style={categoryLabelStyle}>{p.category}</span>
              </div>

              <div style={productMetaStyle}>
                <div style={priceStockStyle}>
                  <strong style={priceStyle}>₦{(p.price || 0).toLocaleString()}</strong>
                  <span style={stockStyle}>{p.stock_quantity} {p.unit || 'units'}</span>
                </div>

                <div style={availRowStyle}>
                  <span style={{
                    ...availDotStyle,
                    backgroundColor: p.is_available ? 'var(--accent)' : 'var(--muted)'
                  }}></span>
                  <span style={{
                    ...availTextStyle,
                    color: p.is_available ? 'var(--accent)' : 'var(--muted)'
                  }}>
                    {p.is_available ? 'Available' : 'Unavailable'}
                  </span>
                  <button
                    onClick={() => handleToggleAvailability(p.id, p.is_available)}
                    disabled={togglingId === p.id}
                    style={{
                      ...availBtnStyle,
                      backgroundColor: p.is_available ? 'var(--status-cancelled)' : 'var(--accent)',
                      opacity: togglingId === p.id ? 0.5 : 1
                    }}
                  >
                    {togglingId === p.id ? '...' : p.is_available ? 'Hide' : 'Show'}
                  </button>
                </div>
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
  marginTop: '4px',
  marginBottom: '20px'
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

const gridStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const productCardStyle = {
  backgroundColor: 'white',
  padding: '12px',
  display: 'flex',
  alignItems: 'center',
  gap: '14px'
};

const productImgStyle = {
  width: '60px',
  height: '60px',
  objectFit: 'cover',
  borderRadius: 'var(--radius-sm)',
  flexShrink: 0
};

const productInfoStyle = {
  flex: 1,
  minWidth: 0
};

const productTitleStyle = {
  fontSize: '14px',
  fontWeight: '700',
  color: 'var(--foreground)',
  margin: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
};

const merchantLabelStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  fontWeight: '500',
  display: 'block',
  marginTop: '2px'
};

const categoryLabelStyle = {
  fontSize: '10px',
  color: 'var(--primary)',
  fontWeight: '700',
  backgroundColor: 'var(--primary-light)',
  padding: '2px 6px',
  borderRadius: '8px',
  display: 'inline-block',
  marginTop: '4px'
};

const productMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '6px',
  flexShrink: 0
};

const priceStockStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '1px'
};

const priceStyle = {
  fontSize: '13px',
  color: 'var(--primary)',
  fontWeight: '800'
};

const stockStyle = {
  fontSize: '10px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const availRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px'
};

const availDotStyle = {
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  flexShrink: 0
};

const availTextStyle = {
  fontSize: '10px',
  fontWeight: '600'
};

const availBtnStyle = {
  color: 'white',
  padding: '4px 10px',
  borderRadius: '12px',
  fontSize: '10px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  transition: 'all 0.2s'
};
