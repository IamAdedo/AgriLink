"use client";

import React, { useState, useEffect } from 'react';
import { getManagerOrders } from '@/lib/actions/admin';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PAID', label: 'Paid' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'READY', label: 'Ready' },
  { key: 'IN_TRANSIT', label: 'In Transit' },
  { key: 'DELIVERED', label: 'Delivered' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_COLORS = {
  PENDING: 'var(--status-pending)',
  PAID: 'var(--status-preparing)',
  PREPARING: 'var(--status-preparing)',
  READY: 'var(--status-ready)',
  IN_TRANSIT: 'var(--status-transit)',
  DELIVERED: 'var(--status-delivered)',
  CANCELLED: 'var(--status-cancelled)',
};

export default function AdminOrders() {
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
      <h2 style={titleStyle}>Order Management</h2>
      <span style={subtitleStyle}>{orders.length} total orders</span>

      {/* Filter Tabs */}
      <div style={filterRowStyle}>
        {STATUS_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              ...filterBtnStyle,
              ...(filter === tab.key ? {
                backgroundColor: STATUS_COLORS[tab.key] || 'var(--primary)',
                color: 'white',
                borderColor: STATUS_COLORS[tab.key] || 'var(--primary)'
              } : {})
            }}
          >
            {tab.label}
            {tab.key !== 'ALL' && (
              <span style={filterCountStyle}>
                {orders.filter(o => o.status === tab.key).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>No orders match the selected filter.</p>
        </div>
      ) : (
        <div style={listStyle}>
          {filteredOrders.map(o => (
            <div key={o.id} style={orderCardStyle} className="premium-card">
              <div style={orderHeaderStyle}>
                <div>
                  <strong style={orderIdStyle}>Order #{o.id.slice(0, 8)}</strong>
                  <span style={orderTimeStyle}>
                    {new Date(o.created_at).toLocaleDateString()} {new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <span style={{ ...statusBadgeStyle, backgroundColor: STATUS_COLORS[o.status] || 'var(--muted)' }}>
                  {o.status}
                </span>
              </div>

              <div style={orderBodyStyle}>
                <div style={infoRowStyle}>
                  <span style={infoLabelStyle}>Buyer</span>
                  <strong style={infoValStyle}>{o.profiles?.full_name || o.user_id?.slice(0, 8) || 'N/A'}</strong>
                </div>
                <div style={infoRowStyle}>
                  <span style={infoLabelStyle}>Merchant</span>
                  <strong style={infoValStyle}>{o.merchants?.name || 'Unknown'}</strong>
                </div>
                <div style={infoRowStyle}>
                  <span style={infoLabelStyle}>Delivery Address</span>
                  <strong style={infoValStyle}>{o.delivery_address || 'N/A'}</strong>
                </div>
              </div>

              {o.order_items && o.order_items.length > 0 && (
                <div style={itemsBoxStyle}>
                  {o.order_items.map((it, idx) => (
                    <div key={idx} style={itemRowStyle}>
                      <span>{it.products?.title || 'Product'}</span>
                      <strong>x{it.quantity} — ₦{((it.unit_price || 0) * it.quantity).toLocaleString()}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div style={orderFooterStyle}>
                <div style={totalsStyle}>
                  <div style={totalRowStyle}>
                    <span style={totalLabelStyle}>Subtotal</span>
                    <span style={totalValStyle}>₦{(o.total_amount || 0).toLocaleString()}</span>
                  </div>
                  {o.delivery_fee > 0 && (
                    <div style={totalRowStyle}>
                      <span style={totalLabelStyle}>Delivery Fee</span>
                      <span style={totalValStyle}>₦{Number(o.delivery_fee).toLocaleString()}</span>
                    </div>
                  )}
                  {o.platform_fee > 0 && (
                    <div style={totalRowStyle}>
                      <span style={totalLabelStyle}>Platform Fee</span>
                      <span style={totalValStyle}>₦{Number(o.platform_fee).toLocaleString()}</span>
                    </div>
                  )}
                  <div style={{ ...totalRowStyle, borderTop: '1px solid var(--border)', paddingTop: '6px', marginTop: '4px' }}>
                    <span style={{ ...totalLabelStyle, fontWeight: '700', color: 'var(--foreground)' }}>Total</span>
                    <strong style={{ ...totalValStyle, color: 'var(--primary)', fontWeight: '800' }}>
                      ₦{(o.total_amount || 0).toLocaleString()}
                    </strong>
                  </div>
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
  display: 'block',
  marginBottom: '20px'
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
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center',
  gap: '4px'
};

const filterCountStyle = {
  fontSize: '9px',
  backgroundColor: 'rgba(0,0,0,0.08)',
  padding: '1px 5px',
  borderRadius: '8px'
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
  gap: '10px'
};

const orderHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid var(--border)',
  paddingBottom: '10px'
};

const orderIdStyle = {
  fontSize: '14px',
  color: 'var(--foreground)'
};

const orderTimeStyle = {
  fontSize: '10px',
  color: 'var(--muted)',
  display: 'block',
  marginTop: '2px'
};

const statusBadgeStyle = {
  fontSize: '9px',
  color: 'white',
  padding: '2px 8px',
  borderRadius: '10px',
  fontWeight: '700',
  letterSpacing: '0.05em'
};

const orderBodyStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const infoRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px'
};

const infoLabelStyle = {
  fontSize: '11px',
  fontWeight: '600',
  color: 'var(--muted)',
  flexShrink: 0
};

const infoValStyle = {
  fontSize: '11px',
  color: 'var(--foreground)',
  textAlign: 'right',
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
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
  gap: '8px',
  fontSize: '12px',
  color: 'var(--foreground)',
  fontWeight: '550'
};

const orderFooterStyle = {
  borderTop: '1px solid var(--border)',
  paddingTop: '12px'
};

const totalsStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const totalRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const totalLabelStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const totalValStyle = {
  fontSize: '12px',
  color: 'var(--foreground)',
  fontWeight: '600'
};
