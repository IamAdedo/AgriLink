"use client";

import React, { useState, useEffect } from 'react';
import { getAdminUsers, updateUserRole } from '@/lib/actions/admin';

const ROLES = ['customer', 'farmer', 'driver', 'manager', 'superadmin'];

const ROLE_COLORS = {
  customer: 'var(--primary)',
  farmer: 'var(--accent)',
  driver: 'var(--status-transit)',
  manager: 'var(--status-preparing)',
  superadmin: 'var(--status-cancelled)',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [confirmUserId, setConfirmUserId] = useState(null);
  const [pendingRole, setPendingRole] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await getAdminUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleRoleChange = (userId, newRole) => {
    const user = users.find(u => u.id === userId);
    if (user && user.role === newRole) return;
    setConfirmUserId(userId);
    setPendingRole(newRole);
  };

  const confirmRoleChange = async () => {
    if (!confirmUserId || !pendingRole) return;
    const userId = confirmUserId;
    const newRole = pendingRole;
    setConfirmUserId(null);
    setPendingRole('');
    setUpdatingId(userId);
    try {
      const { error } = await updateUserRole(userId, newRole);
      if (!error) {
        setUsers(prev =>
          prev.map(u => (u.id === userId ? { ...u, role: newRole } : u))
        );
      }
    } catch (err) {
      console.error('Failed to update role:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const cancelRoleChange = () => {
    setConfirmUserId(null);
    setPendingRole('');
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = searchQuery === '' ||
      (u.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.phone || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={emptyCardStyle} className="premium-card">
          <div style={spinnerWrapStyle}>
            <div style={spinnerStyle}></div>
          </div>
          <p style={emptyTextStyle}>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>User Management</h2>
      <span style={subtitleStyle}>{users.length} registered users</span>

      {/* Search Bar */}
      <div style={searchBarStyle}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={searchInputStyle}
        />
      </div>

      {/* Role Filter Tabs */}
      <div style={filterRowStyle}>
        {['ALL', ...ROLES].map(f => (
          <button
            key={f}
            onClick={() => setRoleFilter(f)}
            style={{
              ...filterBtnStyle,
              ...(roleFilter === f ? activeFilterBtnStyle : {})
            }}
          >
            {f === 'ALL' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            <span style={filterCountStyle}>
              {f === 'ALL' ? users.length : users.filter(u => u.role === f).length}
            </span>
          </button>
        ))}
      </div>

      {filteredUsers.length === 0 ? (
        <div style={emptyCardStyle} className="premium-card">
          <p style={emptyTextStyle}>No users match your search.</p>
        </div>
      ) : (
        <div style={listStyle}>
          {filteredUsers.map(u => (
            <div
              key={u.id}
              style={{
                ...userCardStyle,
                ...(u.role === 'superadmin' ? superadminHighlightStyle : {})
              }}
              className="premium-card"
            >
              <div style={userHeaderStyle}>
                <div style={userInfoStyle}>
                  <strong style={userNameStyle}>{u.full_name || 'Unnamed User'}</strong>
                  <span style={userPhoneStyle}>{u.phone || 'No phone'}</span>
                </div>
                <div style={userMetaStyle}>
                  <span style={{ ...roleBadgeStyle, backgroundColor: ROLE_COLORS[u.role] || 'var(--muted)' }}>
                    {u.role?.toUpperCase()}
                  </span>
                  <span style={dateStyle}>{new Date(u.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div style={roleChangeRowStyle}>
                <label style={changeLabelStyle}>Change Role:</label>
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                  disabled={updatingId === u.id || confirmUserId === u.id}
                  style={{
                    ...roleSelectStyle,
                    ...(updatingId === u.id ? { opacity: 0.5 } : {})
                  }}
                >
                  {ROLES.map(r => (
                    <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                  ))}
                </select>
                {updatingId === u.id && <span style={updatingTextStyle}>Saving...</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmUserId && (
        <div style={modalOverlayStyle} onClick={cancelRoleChange}>
          <div style={modalCardStyle} className="premium-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={modalTitleStyle}>Confirm Role Change</h3>
            <p style={modalDescStyle}>
              Change role of <strong>{users.find(u => u.id === confirmUserId)?.full_name || 'this user'}</strong> to{' '}
              <strong style={{ color: ROLE_COLORS[pendingRole] || 'var(--foreground)' }}>
                {pendingRole?.charAt(0).toUpperCase() + pendingRole?.slice(1)}
              </strong>?
            </p>
            <div style={modalActionsStyle}>
              <button onClick={cancelRoleChange} style={modalCancelBtnStyle}>Cancel</button>
              <button onClick={confirmRoleChange} style={modalConfirmBtnStyle}>Confirm</button>
            </div>
          </div>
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
  marginBottom: '12px'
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

const filterRowStyle = {
  display: 'flex',
  gap: '6px',
  overflowX: 'auto',
  paddingBottom: '8px',
  marginBottom: '16px'
};

const filterBtnStyle = {
  padding: '5px 10px',
  borderRadius: '14px',
  border: '1px solid var(--border)',
  backgroundColor: 'white',
  fontSize: '10px',
  fontWeight: '700',
  color: 'var(--muted)',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center',
  gap: '4px'
};

const activeFilterBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  borderColor: 'var(--primary)'
};

const filterCountStyle = {
  fontSize: '9px',
  backgroundColor: 'rgba(0,0,0,0.08)',
  padding: '1px 5px',
  borderRadius: '8px'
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

const userCardStyle = {
  backgroundColor: 'white',
  padding: '16px'
};

const superadminHighlightStyle = {
  backgroundColor: '#fff8f0',
  borderLeft: '3px solid var(--status-cancelled, #e74c3c)'
};

const userHeaderStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '12px'
};

const userInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  flex: 1
};

const userNameStyle = {
  fontSize: '14px',
  fontWeight: '700',
  color: 'var(--foreground)'
};

const userPhoneStyle = {
  fontSize: '11px',
  color: 'var(--muted)'
};

const userMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '4px'
};

const roleBadgeStyle = {
  fontSize: '9px',
  color: 'white',
  padding: '2px 8px',
  borderRadius: '10px',
  fontWeight: '700',
  letterSpacing: '0.05em'
};

const dateStyle = {
  fontSize: '10px',
  color: 'var(--muted)'
};

const roleChangeRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  borderTop: '1px solid var(--border)',
  paddingTop: '10px'
};

const changeLabelStyle = {
  fontSize: '11px',
  fontWeight: '600',
  color: 'var(--muted)',
  whiteSpace: 'nowrap'
};

const roleSelectStyle = {
  flex: 1,
  padding: '6px 10px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontSize: '12px',
  backgroundColor: 'var(--background)',
  cursor: 'pointer',
  fontWeight: '600',
  color: 'var(--foreground)'
};

const updatingTextStyle = {
  fontSize: '10px',
  color: 'var(--primary)',
  fontWeight: '600'
};

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999,
  padding: '24px'
};

const modalCardStyle = {
  backgroundColor: 'white',
  padding: '24px',
  borderRadius: 'var(--radius-md)',
  width: '100%',
  maxWidth: '360px',
  textAlign: 'center'
};

const modalTitleStyle = {
  fontSize: '16px',
  fontWeight: '800',
  color: 'var(--foreground)',
  marginBottom: '8px'
};

const modalDescStyle = {
  fontSize: '13px',
  color: 'var(--muted)',
  lineHeight: '1.5',
  marginBottom: '20px'
};

const modalActionsStyle = {
  display: 'flex',
  gap: '10px'
};

const modalCancelBtnStyle = {
  flex: 1,
  padding: '10px',
  borderRadius: '14px',
  border: '1px solid var(--border)',
  backgroundColor: 'white',
  fontSize: '12px',
  fontWeight: '700',
  color: 'var(--muted)',
  cursor: 'pointer'
};

const modalConfirmBtnStyle = {
  flex: 1,
  padding: '10px',
  borderRadius: '14px',
  border: 'none',
  backgroundColor: 'var(--primary)',
  fontSize: '12px',
  fontWeight: '700',
  color: 'white',
  cursor: 'pointer'
};
