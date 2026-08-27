"use client";

import React from "react";
import Link from "next/link";

export default function VerifiedPage() {
  return (
    <div style={pageStyle}>
      <div style={cardStyle} className="premium-card">
        <div style={iconContainerStyle}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--status-delivered)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>

        <h1 style={titleStyle}>Email Verified!</h1>
        <p style={descStyle}>
          Your email address has been successfully confirmed. Your account is now active and ready to use.
        </p>

        <Link href="/login" style={btnStyle}>
          Proceed to Login
        </Link>
      </div>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "24px",
  backgroundColor: "var(--background)",
};

const cardStyle = {
  width: "100%",
  maxWidth: "420px",
  padding: "40px 32px",
  textAlign: "center",
};

const iconContainerStyle = {
  width: "100px",
  height: "100px",
  borderRadius: "50%",
  backgroundColor: "#f0fdf4",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 24px",
  border: "2px solid var(--status-delivered)",
};

const titleStyle = {
  fontSize: "24px",
  fontWeight: "800",
  color: "var(--foreground)",
  marginBottom: "12px",
};

const descStyle = {
  fontSize: "14px",
  color: "var(--muted)",
  lineHeight: "1.6",
  marginBottom: "32px",
};

const btnStyle = {
  display: "inline-block",
  padding: "12px 32px",
  borderRadius: "var(--radius-sm)",
  backgroundColor: "var(--primary)",
  color: "white",
  fontSize: "15px",
  fontWeight: "700",
  textDecoration: "none",
  textAlign: "center",
};
