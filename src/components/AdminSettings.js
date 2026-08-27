"use client";

import React, { useState, useEffect } from 'react';
import { getAdminOverview, updatePlatformSetting } from '@/lib/actions/admin';

function parseSettingsValue(settings, key, fallback) {
  const entry = settings.find(s => s.key === key);
  if (!entry) return fallback;
  try {
    return typeof entry.value === 'string' ? JSON.parse(entry.value) : entry.value;
  } catch {
    return fallback;
  }
}

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [baseFee, setBaseFee] = useState('');
  const [perKm, setPerKm] = useState('');
  const [freeThreshold, setFreeThreshold] = useState('');
  const [platformFeePct, setPlatformFeePct] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await getAdminOverview();
      const deliveryFees = parseSettingsValue(data.settings || [], 'delivery_fees', {});
      const platformFees = parseSettingsValue(data.settings || [], 'platform_fees', {});

      setBaseFee(String(deliveryFees.base ?? 500));
      setPerKm(String(deliveryFees.per_km ?? 50));
      setFreeThreshold(String(deliveryFees.free_threshold ?? ''));
      setPlatformFeePct(String(platformFees.percentage ?? 5));
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg('');
    try {
      const deliveryPayload = {
        base: parseFloat(baseFee) || 0,
        per_km: parseFloat(perKm) || 0,
        free_threshold: freeThreshold ? parseFloat(freeThreshold) : null,
      };
      const platformPayload = {
        percentage: parseFloat(platformFeePct) || 0,
      };

      const [dRes, pRes] = await Promise.all([
        updatePlatformSetting('delivery_fees', deliveryPayload),
        updatePlatformSetting('platform_fees', platformPayload),
      ]);

      if (!dRes.error && !pRes.error) {
        setSaveMsg('Settings saved successfully!');
      } else {
        setSaveMsg('Failed to save some settings. Please try again.');
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
      setSaveMsg('An error occurred while saving.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <div style={spinnerWrapStyle}>
            <div style={spinnerStyle}></div>
          </div>
          <p style={emptyTextStyle}>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Platform Settings</h2>
      <span style={subtitleStyle}>Configure delivery fees and platform commission rates.</span>

      {/* Delivery Fees Section */}
      <div style={sectionCardStyle} className="premium-card">
        <div style={sectionHeaderStyle}>
          <div style={{ ...sectionIconStyle, backgroundColor: 'var(--primary-light)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <div>
            <h3 style={sectionTitleStyle}>Delivery Fees</h3>
            <p style={sectionDescStyle}>Control how delivery costs are calculated for customers.</p>
          </div>
        </div>

        <div style={formRowStyle}>
          <label style={labelStyle}>Base Fee (₦)</label>
          <input
            type="number"
            value={baseFee}
            onChange={(e) => setBaseFee(e.target.value)}
            style={inputStyle}
            min="0"
          />
          <span style={hintStyle}>Flat fee applied to every delivery order.</span>
        </div>

        <div style={formRowStyle}>
          <label style={labelStyle}>Per Kilometer Fee (₦)</label>
          <input
            type="number"
            value={perKm}
            onChange={(e) => setPerKm(e.target.value)}
            style={inputStyle}
            min="0"
          />
          <span style={hintStyle}>Additional fee per km beyond the base radius.</span>
        </div>

        <div style={formRowStyle}>
          <label style={labelStyle}>Free Delivery Threshold (₦)</label>
          <input
            type="number"
            value={freeThreshold}
            onChange={(e) => setFreeThreshold(e.target.value)}
            style={inputStyle}
            min="0"
            placeholder="Leave empty to disable"
          />
          <span style={hintStyle}>Orders above this basket value get free delivery. Leave empty to disable.</span>
        </div>
      </div>

      {/* Platform Fees Section */}
      <div style={sectionCardStyle} className="premium-card">
        <div style={sectionHeaderStyle}>
          <div style={{ ...sectionIconStyle, backgroundColor: 'var(--accent-light)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div>
            <h3 style={sectionTitleStyle}>Platform Commission</h3>
            <p style={sectionDescStyle}>Percentage charged per order as the AgriLink platform fee.</p>
          </div>
        </div>

        <div style={formRowStyle}>
          <label style={labelStyle}>Commission Percentage (%)</label>
          <input
            type="number"
            value={platformFeePct}
            onChange={(e) => setPlatformFeePct(e.target.value)}
            style={inputStyle}
            min="0"
            max="100"
            step="0.5"
          />
          <span style={hintStyle}>Applied to each order total. Currently set to {platformFeePct}%.</span>
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          ...saveBtnStyle,
          opacity: saving ? 0.6 : 1
        }}
      >
        {saving ? 'Saving Settings...' : 'Save Platform Settings'}
      </button>

      {saveMsg && (
        <div style={{
          ...feedbackStyle,
          backgroundColor: saveMsg.includes('success') ? 'var(--accent-light, #e8f5e9)' : '#fce4ec',
          color: saveMsg.includes('success') ? 'var(--accent, #2e7d32)' : 'var(--status-cancelled, #e74c3c)'
        }}>
          {saveMsg}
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
  marginBottom: '24px'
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

const sectionCardStyle = {
  backgroundColor: 'white',
  padding: '20px',
  marginBottom: '16px'
};

const sectionHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '16px'
};

const sectionIconStyle = {
  width: '36px',
  height: '36px',
  borderRadius: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
};

const sectionTitleStyle = {
  fontSize: '15px',
  fontWeight: '800',
  color: 'var(--foreground)',
  marginBottom: '2px'
};

const sectionDescStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  lineHeight: '1.4'
};

const formRowStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  marginBottom: '14px'
};

const labelStyle = {
  fontSize: '11px',
  fontWeight: '700',
  color: 'var(--foreground)'
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontSize: '13px',
  backgroundColor: 'var(--background)',
  fontWeight: '600'
};

const hintStyle = {
  fontSize: '10px',
  color: 'var(--muted)',
  fontStyle: 'italic'
};

const saveBtnStyle = {
  width: '100%',
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '14px',
  borderRadius: '24px',
  fontWeight: '800',
  fontSize: '14px',
  cursor: 'pointer',
  border: 'none',
  boxShadow: 'var(--shadow-sm)',
  marginBottom: '12px',
  transition: 'opacity 0.2s'
};

const feedbackStyle = {
  padding: '12px 16px',
  borderRadius: 'var(--radius-sm)',
  fontSize: '12px',
  fontWeight: '700',
  textAlign: 'center',
  animation: 'fadeInUp 0.3s ease-out'
};
