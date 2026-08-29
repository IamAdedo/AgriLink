"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { useApp } from "@/lib/AppContext";
import { logoutAction } from "@/lib/actions/auth";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile } = useApp();
  const [loggingOut, setLoggingOut] = useState(false);

  const roleLabel = {
    farmer: "Verified Farmer",
    driver: "Logistics Partner",
    manager: "Operations Manager",
    superadmin: "Super Admin",
    customer: "Customer",
  }[profile?.role] || "User";

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutAction();
    router.push("/login");
  };

  return (
    <AppLayout>
      <div style={containerStyle}>
        <h2 style={titleStyle}>My Profile</h2>

        <div style={cardStyle} className="premium-card">
          <div style={avatarRowStyle}>
            <div style={avatarStyle}>{profile?.full_name?.charAt(0) || "U"}</div>
            <div style={nameWrapStyle}>
              <h3 style={nameStyle}>{profile?.full_name || "User"}</h3>
              <span style={roleBadgeStyle}>{roleLabel}</span>
            </div>
          </div>
        </div>

        <div style={cardStyle} className="premium-card">
          <h4 style={sectionTitleStyle}>Account Details</h4>
          <div style={detailRowStyle}>
            <span style={detailLabelStyle}>Email</span>
            <strong style={detailValStyle}>{user?.email || profile?.email || "—"}</strong>
          </div>
          <div style={detailRowStyle}>
            <span style={detailLabelStyle}>Phone</span>
            <strong style={detailValStyle}>{profile?.phone || "—"}</strong>
          </div>
          <div style={detailRowStyle}>
            <span style={detailLabelStyle}>Role</span>
            <strong style={detailValStyle}>{roleLabel}</strong>
          </div>
        </div>

        <button onClick={handleLogout} disabled={loggingOut} style={logoutBtnStyle}>
          {loggingOut ? "Signing out…" : "Sign Out"}
        </button>
      </div>
    </AppLayout>
  );
}

const containerStyle = {
  padding: "85px 16px 85px",
  maxWidth: "560px",
  margin: "0 auto",
  animation: "fadeInUp 0.4s ease-out",
};

const titleStyle = {
  fontSize: "20px",
  fontWeight: "800",
  color: "var(--foreground)",
  marginBottom: "20px",
  letterSpacing: "-0.02em",
};

const cardStyle = {
  backgroundColor: "var(--card)",
  padding: "20px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  marginBottom: "16px",
};

const avatarRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
};

const avatarStyle = {
  width: "64px",
  height: "64px",
  borderRadius: "50%",
  backgroundColor: "var(--accent)",
  color: "white",
  fontSize: "28px",
  fontWeight: "700",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 2px 6px rgba(0,100,48,0.15)",
  flexShrink: 0,
};

const nameWrapStyle = {
  minWidth: 0,
};

const nameStyle = {
  fontSize: "18px",
  fontWeight: "700",
  color: "var(--foreground)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const roleBadgeStyle = {
  display: "inline-block",
  fontSize: "11px",
  fontWeight: "700",
  color: "var(--accent)",
  backgroundColor: "var(--accent-light)",
  padding: "3px 10px",
  borderRadius: "12px",
  marginTop: "4px",
};

const sectionTitleStyle = {
  fontSize: "12px",
  fontWeight: "800",
  color: "var(--muted)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  marginBottom: "12px",
};

const detailRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  padding: "10px 0",
  borderBottom: "1px solid var(--border)",
};

const detailLabelStyle = {
  fontSize: "13px",
  color: "var(--muted)",
  flexShrink: 0,
};

const detailValStyle = {
  fontSize: "13px",
  color: "var(--foreground)",
  textAlign: "right",
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const logoutBtnStyle = {
  width: "100%",
  padding: "14px",
  borderRadius: "var(--radius-sm)",
  backgroundColor: "var(--status-cancelled)",
  color: "white",
  fontSize: "15px",
  fontWeight: "700",
  cursor: "pointer",
  border: "none",
};
