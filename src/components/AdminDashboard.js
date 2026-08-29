"use client";

import React, { useState, useEffect } from 'react';
import { getAdminOverview } from '@/lib/actions/admin';
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function AdminDashboard() {
  const isMobile = useMediaQuery('(max-width: 640px)');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const overview = await getAdminOverview();
      setData(overview);
    } catch (err) {
      console.error('Failed to load admin overview:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <div style={spinnerWrapStyle}>
            <div style={spinnerStyle}></div>
          </div>
          <p style={emptyTextStyle}>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>Failed to load dashboard data.</p>
        </div>
      </div>
    );
  }

  const roles = data.roleCounts || {};
  const roleEntries = [
    { key: 'customer', label: 'Customers', color: 'var(--primary)' },
    { key: 'farmer', label: 'Farmers', color: 'var(--accent)' },
    { key: 'driver', label: 'Drivers', color: 'var(--status-transit)' },
    { key: 'manager', label: 'Managers', color: 'var(--status-preparing)' },
    { key: 'superadmin', label: 'Superadmins', color: 'var(--status-cancelled)' },
  ];

  return (
    <div style={containerStyle}>
      <div style={welcomeStyle}>
        <span style={helloTextStyle}>Admin Control Center</span>
        <h2 style={subTextStyle}>Platform overview and system health.</h2>
      </div>

      {/* 3x2 Stats Grid */}
      <div style={{ ...statsGridStyle, gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)' }}>
        <div style={statCardStyle} className="premium-card">
          <div style={{ ...statIconStyle, backgroundColor: 'var(--primary-light)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span style={statLabelStyle}>TOTAL USERS</span>
          <strong style={statValStyle}>{data.totalUsers}</strong>
          <span style={statSubStyle}>{Object.values(roles).reduce((a, b) => a + b, 0)} registered</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <div style={{ ...statIconStyle, backgroundColor: 'var(--accent-light)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span style={statLabelStyle}>MERCHANTS</span>
          <strong style={statValStyle}>{data.totalMerchants}</strong>
          <span style={statSubStyle}>{data.activeMerchants} active</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <div style={{ ...statIconStyle, backgroundColor: 'var(--primary-light)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
          <span style={statLabelStyle}>PRODUCTS</span>
          <strong style={statValStyle}>{data.totalProducts}</strong>
          <span style={statSubStyle}>listed on platform</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <div style={{ ...statIconStyle, backgroundColor: 'var(--status-pending)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>
          <span style={statLabelStyle}>ORDERS</span>
          <strong style={statValStyle}>{data.totalOrders}</strong>
          <span style={statSubStyle}>all time</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <div style={{ ...statIconStyle, backgroundColor: 'var(--accent-light)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <span style={statLabelStyle}>REVENUE</span>
          <strong style={statValAccentStyle}>₦{(data.totalRevenue || 0).toLocaleString()}</strong>
          <span style={statSubStyle}>platform earnings</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <div style={{ ...statIconStyle, backgroundColor: 'var(--status-transit)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 12 20 22 4 22 4 12" />
              <rect x="2" y="7" width="20" height="5" />
              <line x1="12" y1="22" x2="12" y2="7" />
              <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
              <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
            </svg>
          </div>
          <span style={statLabelStyle}>ACTIVE PROMOS</span>
          <strong style={statValStyle}>{data.activePromotions}</strong>
          <span style={statSubStyle}>currently running</span>
        </div>
      </div>

      {/* Order Fulfillment */}
      <h3 style={sectionTitleStyle}>Order Fulfillment</h3>
      <div style={fulfillmentCardStyle} className="premium-card">
        <div style={fulfillmentRowStyle}>
          <div style={fulfillmentItemStyle}>
            <span style={fulfillLabelStyle}>Pending</span>
            <strong style={{ ...fulfillValStyle, color: 'var(--status-pending)' }}>{data.pendingOrders}</strong>
          </div>
          <div style={fulfillDividerStyle}></div>
          <div style={fulfillmentItemStyle}>
            <span style={fulfillLabelStyle}>Delivered</span>
            <strong style={{ ...fulfillValStyle, color: 'var(--status-delivered)' }}>{data.deliveredOrders}</strong>
          </div>
          <div style={fulfillDividerStyle}></div>
          <div style={fulfillmentItemStyle}>
            <span style={fulfillLabelStyle}>Completion</span>
            <strong style={{ ...fulfillValStyle, color: 'var(--accent)' }}>
              {data.totalOrders > 0 ? Math.round((data.deliveredOrders / data.totalOrders) * 100) : 0}%
            </strong>
          </div>
        </div>
      </div>

      {/* Role Breakdown */}
      <h3 style={sectionTitleStyle}>User Role Breakdown</h3>
      <div style={rolesCardStyle} className="premium-card">
        {roleEntries.map((r, idx) => (
          <div key={r.key} style={{
            ...roleRowStyle,
            ...(idx < roleEntries.length - 1 ? { borderBottom: '1px solid var(--border)' } : {})
          }}>
            <div style={roleLeftStyle}>
              <div style={{ ...roleDotStyle, backgroundColor: r.color }}></div>
              <span style={roleNameStyle}>{r.label}</span>
            </div>
            <strong style={roleCountStyle}>{roles[r.key] || 0}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

const containerStyle = {
  padding: '85px 16px 85px 16px',
  maxWidth: '800px',
  margin: '0 auto',
  animation: 'fadeInUp 0.4s ease-out'
};

const welcomeStyle = {
  marginBottom: '24px'
};

const helloTextStyle = {
  fontSize: '15px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const subTextStyle = {
  fontSize: '20px',
  fontWeight: '700',
  color: 'var(--foreground)',
  lineHeight: '1.2',
  marginTop: '4px'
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

const statsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '10px',
  marginBottom: '24px'
};

const statCardStyle = {
  backgroundColor: 'white',
  padding: '14px 12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const statIconStyle = {
  width: '32px',
  height: '32px',
  borderRadius: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '6px'
};

const statLabelStyle = {
  fontSize: '9px',
  fontWeight: '700',
  color: 'var(--muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const statValStyle = {
  fontSize: '20px',
  fontWeight: '800',
  color: 'var(--foreground)',
  lineHeight: '1.1'
};

const statValAccentStyle = {
  fontSize: '16px',
  fontWeight: '800',
  color: 'var(--accent)',
  lineHeight: '1.1'
};

const statSubStyle = {
  fontSize: '10px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const sectionTitleStyle = {
  fontSize: '15px',
  fontWeight: '800',
  color: 'var(--foreground)',
  letterSpacing: '-0.01em',
  marginBottom: '12px'
};

const fulfillmentCardStyle = {
  backgroundColor: 'white',
  padding: '20px',
  marginBottom: '24px'
};

const fulfillmentRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-around',
  gap: '8px'
};

const fulfillmentItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4px'
};

const fulfillLabelStyle = {
  fontSize: '10px',
  fontWeight: '600',
  color: 'var(--muted)',
  textTransform: 'uppercase'
};

const fulfillValStyle = {
  fontSize: '20px',
  fontWeight: '800'
};

const fulfillDividerStyle = {
  width: '1px',
  height: '36px',
  backgroundColor: 'var(--border)'
};

const rolesCardStyle = {
  backgroundColor: 'white',
  padding: '4px 16px'
};

const roleRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 0'
};

const roleLeftStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px'
};

const roleDotStyle = {
  width: '8px',
  height: '8px',
  borderRadius: '50%'
};

const roleNameStyle = {
  fontSize: '13px',
  fontWeight: '600',
  color: 'var(--foreground)'
};

const roleCountStyle = {
  fontSize: '14px',
  fontWeight: '800',
  color: 'var(--foreground)'
};
