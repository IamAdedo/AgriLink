"use client";

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/AppContext';
import { getManagerOverview } from '@/lib/actions/admin';
import { useMediaQuery } from '@/lib/useMediaQuery';

export default function ManagerDashboard() {
  const { profile } = useApp();
  const isMobile = useMediaQuery('(max-width: 640px)');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const overview = await getManagerOverview();
      setData(overview);
    } catch (err) {
      console.error('Failed to load manager overview:', err);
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
          <p style={emptyTextStyle}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={welcomeStyle}>
        <span style={helloTextStyle}>Manager Portal</span>
        <h2 style={subTextStyle}>Welcome back, {profile?.full_name || 'Manager'}</h2>
      </div>

      {/* Stats Grid */}
      <div style={{ ...statsGridStyle, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
        <div style={statCardStyle} className="premium-card">
          <span style={statLabelStyle}>TOTAL MERCHANTS</span>
          <h2 style={statValueStyle}>{data?.totalMerchants || 0}</h2>
          <span style={statSubStyle}>{data?.activeMerchants || 0} active</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <span style={statLabelStyle}>ACTIVE MERCHANTS</span>
          <h2 style={statValueAccentStyle}>{data?.activeMerchants || 0}</h2>
          <span style={statSubStyle}>of {data?.totalMerchants || 0} total</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <span style={statLabelStyle}>TOTAL PRODUCTS</span>
          <h2 style={statValueStyle}>{data?.totalProducts || 0}</h2>
          <span style={statSubStyle}>{data?.activeProducts || 0} available</span>
        </div>
        <div style={statCardStyle} className="premium-card">
          <span style={statLabelStyle}>TOTAL ORDERS</span>
          <h2 style={statValueStyle}>{data?.totalOrders || 0}</h2>
          <span style={statSubStyle}>all time</span>
        </div>
      </div>

      {/* Revenue Summary Card */}
      <div style={revenueCardStyle} className="premium-card">
        <div style={revenueHeaderStyle}>
          <div>
            <span style={revenueLabelStyle}>TOTAL REVENUE</span>
            <h1 style={revenueValueStyle}>₦{(data?.totalRevenue || 0).toLocaleString()}</h1>
            <span style={revenueSubStyle}>Across all merchant orders</span>
          </div>
          <div style={revenueIconStyle}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
        </div>

        <div style={revenueBreakdownStyle}>
          <div style={breakdownItemStyle}>
            <span style={breakdownLabelStyle}>Active Products</span>
            <strong style={breakdownValueStyle}>{data?.activeProducts || 0}</strong>
          </div>
          <div style={breakdownDividerStyle}></div>
          <div style={breakdownItemStyle}>
            <span style={breakdownLabelStyle}>Active Merchants</span>
            <strong style={breakdownValueStyle}>{data?.activeMerchants || 0}</strong>
          </div>
          <div style={breakdownDividerStyle}></div>
          <div style={breakdownItemStyle}>
            <span style={breakdownLabelStyle}>Total Orders</span>
            <strong style={breakdownValueStyle}>{data?.totalOrders || 0}</strong>
          </div>
        </div>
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

const statsGridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '12px',
  marginBottom: '20px'
};

const statCardStyle = {
  backgroundColor: 'white',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const statLabelStyle = {
  fontSize: '10px',
  fontWeight: '800',
  letterSpacing: '0.08em',
  color: 'var(--muted)'
};

const statValueStyle = {
  fontSize: '28px',
  fontWeight: '800',
  color: 'var(--foreground)',
  lineHeight: '1.1'
};

const statValueAccentStyle = {
  fontSize: '28px',
  fontWeight: '800',
  color: 'var(--accent)',
  lineHeight: '1.1'
};

const statSubStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const revenueCardStyle = {
  background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
  color: 'white',
  padding: '24px',
  borderRadius: 'var(--radius-md)',
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  border: 'none',
  boxShadow: 'var(--shadow-md)'
};

const revenueHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start'
};

const revenueLabelStyle = {
  fontSize: '10px',
  fontWeight: '800',
  letterSpacing: '0.1em',
  opacity: '0.7',
  display: 'block'
};

const revenueValueStyle = {
  fontSize: '28px',
  fontWeight: '800',
  margin: '4px 0'
};

const revenueSubStyle = {
  fontSize: '11px',
  color: 'var(--accent-light)',
  fontWeight: '600'
};

const revenueIconStyle = {
  width: '48px',
  height: '48px',
  backgroundColor: 'rgba(255,255,255,0.15)',
  borderRadius: '14px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const revenueBreakdownStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  backgroundColor: 'rgba(255,255,255,0.1)',
  borderRadius: 'var(--radius-sm)',
  padding: '14px 16px',
  gap: '0'
};

const breakdownItemStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2px'
};

const breakdownLabelStyle = {
  fontSize: '10px',
  opacity: '0.7',
  fontWeight: '600'
};

const breakdownValueStyle = {
  fontSize: '16px',
  fontWeight: '800'
};

const breakdownDividerStyle = {
  width: '1px',
  height: '32px',
  backgroundColor: 'rgba(255,255,255,0.2)',
  flexShrink: 0
};
