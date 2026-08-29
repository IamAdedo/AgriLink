"use client";

import React, { useState, useEffect } from 'react';
import { getManagerMerchants, toggleMerchantActive } from '@/lib/actions/admin';
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function ManagerMerchants() {
  const isMobile = useMediaQuery('(max-width: 480px)');
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await getManagerMerchants();
      setMerchants(data);
    } catch (err) {
      console.error('Failed to load merchants:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleToggle = async (merchantId, currentStatus) => {
    setTogglingId(merchantId);
    try {
      await toggleMerchantActive(merchantId, !currentStatus);
      setMerchants(prev =>
        prev.map(m => m.id === merchantId ? { ...m, is_active: !m.is_active } : m)
      );
    } catch (err) {
      console.error('Failed to toggle merchant:', err);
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
          <p style={emptyTextStyle}>Loading merchants...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Merchant Management</h2>
      <span style={subtitleStyle}>{merchants.length} registered merchant{merchants.length !== 1 ? 's' : ''}</span>

      {merchants.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>No merchants registered yet.</p>
        </div>
      ) : (
        <div style={listStyle}>
          {merchants.map(m => (
            <div key={m.id} style={merchantCardStyle} className="premium-card">
              <div style={merchantHeaderStyle}>
                <div style={merchantInfoStyle}>
                  <h4 style={merchantNameStyle}>{m.name}</h4>
                  <span style={merchantAddrStyle}>{m.address || 'No address provided'}</span>
                </div>
                <span style={{
                  ...activePillStyle,
                  backgroundColor: m.is_active ? 'var(--accent-light)' : 'var(--background)',
                  color: m.is_active ? 'var(--accent)' : 'var(--muted)'
                }}>
                  {m.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div style={{ ...ownerRowStyle, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
                <span style={ownerLabelStyle}>Owner</span>
                <span style={ownerValueStyle}>{m.profiles?.full_name || 'Unknown'}</span>
                <span style={{ ...ownerEmailStyle, marginLeft: isMobile ? 0 : 'auto' }}>{m.profiles?.email || ''}</span>
              </div>

              <div style={toggleRowStyle}>
                <span style={toggleLabelStyle}>
                  {m.is_active ? 'Merchant is live on marketplace' : 'Merchant is currently hidden'}
                </span>
                <button
                  onClick={() => handleToggle(m.id, m.is_active)}
                  disabled={togglingId === m.id}
                  style={{
                    ...toggleBtnStyle,
                    backgroundColor: m.is_active ? 'var(--status-cancelled)' : 'var(--accent)',
                    opacity: togglingId === m.id ? 0.5 : 1
                  }}
                >
                  {togglingId === m.id ? 'Saving...' : m.is_active ? 'Deactivate' : 'Activate'}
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

const listStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const merchantCardStyle = {
  backgroundColor: 'white',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const merchantHeaderStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '12px'
};

const merchantInfoStyle = {
  flex: 1
};

const merchantNameStyle = {
  fontSize: '15px',
  fontWeight: '700',
  color: 'var(--foreground)',
  margin: 0
};

const merchantAddrStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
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

const ownerRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '12px',
  color: 'var(--muted)',
  backgroundColor: 'var(--background)',
  padding: '8px 12px',
  borderRadius: 'var(--radius-sm)'
};

const ownerLabelStyle = {
  fontSize: '10px',
  fontWeight: '700',
  color: 'var(--muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const ownerValueStyle = {
  fontWeight: '700',
  color: 'var(--foreground)',
  fontSize: '13px'
};

const ownerEmailStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  marginLeft: 'auto'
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
