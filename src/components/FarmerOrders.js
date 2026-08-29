"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getMerchantData, updateOrderStatus } from "@/lib/actions/data";
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function FarmerOrders() {
  const router = useRouter();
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
      const data = await getMerchantData();
      setOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredOrders = orders.filter(o => {
    if (filter === 'ALL') return true;
    if (filter === 'ACTIVE') return o.status !== 'DELIVERED' && o.status !== 'CANCELLED';
    if (filter === 'COMPLETED') return o.status === 'DELIVERED';
    return o.status === filter;
  });

  const handleUpdateStatus = async (orderId, currentStatus) => {
    if (currentStatus === 'PENDING') {
      await updateOrderStatus(orderId, 'PREPARING');
    } else if (currentStatus === 'PREPARING') {
      await updateOrderStatus(orderId, 'READY');
    }
    loadData();
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Order Management</h2>

      {/* Filter Tabs */}
      <div style={filterRowStyle}>
        {['ALL', 'ACTIVE', 'PENDING', 'PREPARING', 'READY', 'COMPLETED'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...filterBtnStyle,
              ...(filter === f ? activeFilterBtnStyle : {})
            }}
          >
            {f}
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
                  <strong>Order #{o.id.slice(0, 8)}</strong>
                  <span style={orderTimeStyle}>{new Date(o.created_at).toLocaleDateString()} {new Date(o.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <span style={{ ...statusBadgeStyle, backgroundColor: `var(--status-${o.status.toLowerCase()})` }}>{o.status}</span>
              </div>

              <div style={orderBodyStyle}>
                <div style={{ ...customerInfoStyle, flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center' }}>
                  <span>Customer:</span>
                  <strong style={customerInfoValStyle}>{o.user_id?.slice(0, 8) || 'N/A'}</strong>
                </div>
                <div style={{ ...customerInfoStyle, flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center' }}>
                  <span>Delivery Address:</span>
                  <strong style={customerInfoValStyle}>{o.delivery_address || 'N/A'}</strong>
                </div>
                {o.notes && (
                  <div style={{ ...customerInfoStyle, flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center' }}>
                    <span>Notes:</span>
                    <strong style={customerInfoValStyle}>{o.notes}</strong>
                  </div>
                )}
              </div>

              <div style={itemsListStyle}>
                {o.order_items?.map((it, idx) => (
                  <div key={idx} style={itemRowStyle}>
                    <span>{it.products?.title || 'Product'}</span>
                    <strong>x{it.quantity} (₦{(it.unit_price || 0).toLocaleString()}/u)</strong>
                  </div>
                ))}
              </div>

              <div style={orderFooterStyle}>
                <div style={totalStyle}>
                  <span>Total Amount</span>
                  <strong>₦{(o.total_amount || 0).toLocaleString()}</strong>
                </div>

                {o.status === 'PENDING' && (
                  <button onClick={() => handleUpdateStatus(o.id, 'PENDING')} style={actionBtnStyle}>
                    Accept Order
                  </button>
                )}
                {o.status === 'PREPARING' && (
                  <button onClick={() => handleUpdateStatus(o.id, 'PREPARING')} style={{ ...actionBtnStyle, backgroundColor: 'var(--status-ready)' }}>
                    Mark Ready for Pickup
                  </button>
                )}
                {o.status === 'READY' && <span style={statusLabelStyle}>Awaiting Driver Claim</span>}
                {o.status === 'IN_TRANSIT' && <span style={{ ...statusLabelStyle, color: 'var(--status-transit)' }}>In Transit</span>}
                {o.status === 'DELIVERED' && <span style={{ ...statusLabelStyle, color: 'var(--status-delivered)' }}>Delivered & Paid</span>}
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
  marginBottom: '20px',
  letterSpacing: '-0.02em'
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

const emptyCardStyle = {
  padding: '40px',
  backgroundColor: 'white',
  textAlign: 'center'
};

const emptyTextStyle = {
  fontSize: '13px',
  color: 'var(--muted)',
  fontStyle: 'italic'
};

const listStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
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
  alignItems: 'center',
  borderBottom: '1px solid var(--border)',
  paddingBottom: '10px'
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
  gap: '6px',
  fontSize: '12px',
  color: 'var(--muted)'
};

const customerInfoStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '8px'
};

const customerInfoValStyle = {
  textAlign: 'right',
  minWidth: 0
};

const itemsListStyle = {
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

const orderFooterStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderTop: '1px solid var(--border)',
  paddingTop: '12px',
  marginTop: '4px'
};

const totalStyle = {
  display: 'flex',
  flexDirection: 'column'
};

const actionBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '8px 16px',
  borderRadius: '20px',
  fontSize: '12px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  boxShadow: 'var(--shadow-sm)'
};

const statusLabelStyle = {
  fontSize: '12px',
  fontWeight: '700',
  color: 'var(--primary)'
};
