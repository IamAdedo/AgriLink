"use client";

import React, { useState, useEffect } from 'react';
import { getAdminMerchants, adminToggleMerchant } from '@/lib/actions/admin';
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function AdminMerchants() {
  const isMobile = useMediaQuery('(max-width: 480px)');
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await getAdminMerchants();
      setMerchants(data);
    } catch (err) {
      console.error('Failed to load merchants:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleToggleActive = async (merchantId, currentActive) => {
    setTogglingId(merchantId);
    try {
      const { error } = await adminToggleMerchant(merchantId, !currentActive);
      if (!error) {
        setMerchants(prev =>
          prev.map(m =>
            m.id === merchantId ? { ...m, is_active: !currentActive } : m
          )
        );
      }
    } catch (err) {
      console.error('Failed to toggle merchant:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const filteredMerchants = merchants.filter(m => {
    if (searchQuery === '') return true;
    const q = searchQuery.toLowerCase();
    return (
      (m.name || '').toLowerCase().includes(q) ||
      (m.address || '').toLowerCase().includes(q) ||
      (m.profiles?.full_name || '').toLowerCase().includes(q)
    );
  });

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
      <span style={subtitleStyle}>{merchants.length} registered merchants</span>

      {/* Search Bar */}
      <div style={searchBarStyle}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search merchants by name, address, or owner..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={searchInputStyle}
        />
      </div>

      {filteredMerchants.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>{merchants.length === 0 ? 'No merchants registered yet.' : 'No merchants match your search.'}</p>
        </div>
      ) : (
        <div style={listStyle}>
          {filteredMerchants.map(m => (
            <div key={m.id} style={merchantCardStyle} className="premium-card">
              <div style={merchantHeaderStyle}>
                <div style={merchantInfoStyle}>
                  <strong style={merchantNameStyle}>{m.name}</strong>
                  <span style={merchantOwnerStyle}>Owner: {m.profiles?.full_name || 'Unknown'}</span>
                  <span style={merchantAddressStyle}>{m.address || 'No address'}</span>
                </div>
                <div style={merchantMetaStyle}>
                  <span style={{
                    ...statusBadgeStyle,
                    backgroundColor: m.is_active ? 'var(--status-delivered)' : 'var(--status-cancelled)'
                  }}>
                    {m.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
              </div>

              <div style={{ ...merchantDetailsRowStyle, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
                <div style={detailItemStyle}>
                  <span style={detailLabelStyle}>Commission Rate</span>
                  <span style={detailValStyle}>{m.commission_rate || 5}%</span>
                </div>
                <div style={detailItemStyle}>
                  <span style={detailLabelStyle}>Owner Email</span>
                  <span style={detailValStyle}>{m.profiles?.email || 'N/A'}</span>
                </div>
              </div>

              <div style={merchantActionsStyle}>
                <button
                  onClick={() => handleToggleActive(m.id, m.is_active)}
                  disabled={togglingId === m.id}
                  style={{
                    ...toggleBtnStyle,
                    backgroundColor: m.is_active ? 'var(--status-cancelled)' : 'var(--status-delivered)',
                    opacity: togglingId === m.id ? 0.5 : 1
                  }}
                >
                  {togglingId === m.id ? 'Updating...' : m.is_active ? 'Deactivate' : 'Activate'}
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
  display: 'block',
  marginBottom: '16px'
};

const searchBarStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  backgroundColor: 'white',
  padding: '10px 14px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)',
  marginBottom: '20px'
};

const searchInputStyle = {
  flex: 1,
  border: 'none',
  outline: 'none',
  fontSize: '13px',
  color: 'var(--foreground)',
  backgroundColor: 'transparent',
  fontWeight: '500'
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
  gap: '8px',
  justifyContent: 'space-between',
  alignItems: 'flex-start'
};

const merchantInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  flex: 1
};

const merchantNameStyle = {
  fontSize: '15px',
  fontWeight: '700',
  color: 'var(--foreground)'
};

const merchantOwnerStyle = {
  fontSize: '11px',
  color: 'var(--muted)'
};

const merchantAddressStyle = {
  fontSize: '11px',
  color: 'var(--muted)'
};

const merchantMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '4px'
};

const statusBadgeStyle = {
  fontSize: '9px',
  color: 'white',
  padding: '2px 8px',
  borderRadius: '10px',
  fontWeight: '700',
  letterSpacing: '0.05em'
};

const merchantDetailsRowStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '12px',
  backgroundColor: 'var(--background)',
  padding: '12px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)'
};

const detailItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const detailLabelStyle = {
  fontSize: '9px',
  fontWeight: '700',
  color: 'var(--muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const detailValStyle = {
  fontSize: '12px',
  fontWeight: '600',
  color: 'var(--foreground)'
};

const merchantActionsStyle = {
  borderTop: '1px solid var(--border)',
  paddingTop: '12px'
};

const toggleBtnStyle = {
  width: '100%',
  padding: '10px',
  borderRadius: '20px',
  color: 'white',
  fontSize: '12px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  transition: 'opacity 0.2s'
};
