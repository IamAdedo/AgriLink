"use client";

import React, { useState, useEffect } from 'react';
import { getManagerOrders } from '@/lib/actions/admin';
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function ManagerOrders() {
  const isMobile = useMediaQuery('(max-width: 480px)');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await getManagerOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredOrders = orders.filter(o => {
    if (filter === 'ALL') return true;
    if (filter === 'ACTIVE') return o.status !== 'DELIVERED' && o.status !== 'CANCELLED';
    return o.status === filter;
  });

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <div style={spinnerWrapStyle}>
            <div style={spinnerStyle}></div>
          </div>
          <p style={emptyTextStyle}>Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>All Orders</h2>
      <span style={subtitleStyle}>{orders.length} total order{orders.length !== 1 ? 's' : ''}</span>

      {/* Filter Tabs */}
      <div style={filterRowStyle}>
        {['ALL', 'ACTIVE', 'PENDING', 'PREPARING', 'READY', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...filterBtnStyle,
              ...(filter === f ? activeFilterBtnStyle : {})
            }}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>No orders match this filter.</p>
        </div>
      ) : (
        <div style={listStyle}>
          {filteredOrders.map(o => (
            <div key={o.id} style={orderCardStyle} className="premium-card">
              <div style={orderHeaderStyle}>
                <div>
                  <strong style={orderIdStyle}>#{o.id.slice(0, 8)}</strong>
                  <span style={dateStyle}>
                    {new Date(o.created_at).toLocaleDateString()} {new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <span style={{
                  ...statusBadgeStyle,
                  backgroundColor: getStatusColor(o.status)
                }}>
                  {o.status}
                </span>
              </div>

              <div style={{ ...infoGridStyle, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
                <div style={infoItemStyle}>
                  <span style={infoLabelStyle}>Buyer</span>
                  <strong style={infoValueStyle}>{o.profiles?.full_name || 'Unknown'}</strong>
                </div>
                <div style={infoItemStyle}>
                  <span style={infoLabelStyle}>Merchant</span>
                  <strong style={infoValueStyle}>{o.merchants?.name || 'Unknown'}</strong>
                </div>
              </div>

              {o.order_items && o.order_items.length > 0 && (
                <div style={itemsBoxStyle}>
                  {o.order_items.map((it, idx) => (
                    <div key={idx} style={itemRowStyle}>
                      <span>{it.products?.title || 'Product'}</span>
                      <strong>x{it.quantity}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div style={footerStyle}>
                <strong style={totalStyle}>₦{(o.total_amount || 0).toLocaleString()}</strong>
                {o.delivery_address && (
                  <span style={addressStyle}>📍 {o.delivery_address}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getStatusColor(status) {
  switch (status) {
    case 'PENDING': return 'var(--status-pending)';
    case 'PREPARING': return '#f59e0b';
    case 'READY': return '#3b82f6';
    case 'IN_TRANSIT': return '#8b5cf6';
    case 'DELIVERED': return 'var(--status-delivered)';
    case 'CANCELLED': return 'var(--status-cancelled)';
    default: return 'var(--muted)';
  }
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

const filterRowStyle = {
  display: 'flex',
  gap: '8px',
  overflowX: 'auto',
  paddingBottom: '8px',
  marginBottom: '20px'
};

const filterBtnStyle = {
  padding: '6px 12px',
  borderRadius: '14px',
  border: '1px solid var(--border)',
  backgroundColor: 'white',
  fontSize: '11px',
  fontWeight: '700',
  color: 'var(--muted)',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: 'all 0.2s'
};

const activeFilterBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  borderColor: 'var(--primary)'
};

const listStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '14px'
};

const orderCardStyle = {
  backgroundColor: 'white',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const orderHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const orderIdStyle = {
  fontSize: '14px',
  color: 'var(--foreground)'
};

const dateStyle = {
  fontSize: '10px',
  color: 'var(--muted)',
  display: 'block',
  marginTop: '2px'
};

const statusBadgeStyle = {
  fontSize: '9px',
  color: 'white',
  padding: '3px 10px',
  borderRadius: '10px',
  fontWeight: '700',
  letterSpacing: '0.05em',
  flexShrink: 0
};

const infoGridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '10px'
};

const infoItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px'
};

const infoLabelStyle = {
  fontSize: '10px',
  fontWeight: '700',
  color: 'var(--muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const infoValueStyle = {
  fontSize: '13px',
  color: 'var(--foreground)',
  fontWeight: '600'
};

const itemsBoxStyle = {
  backgroundColor: 'var(--background)',
  padding: '10px 12px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px'
};

const itemRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '12px',
  color: 'var(--foreground)',
  fontWeight: '550'
};

const footerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderTop: '1px solid var(--border)',
  paddingTop: '10px'
};

const totalStyle = {
  fontSize: '15px',
  color: 'var(--primary)',
  fontWeight: '800'
};

const addressStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  fontWeight: '500'
};
