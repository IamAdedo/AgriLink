"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function VerifiedPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/");
    }, 3000);
    return () => clearTimeout(timer);
  }, [router]);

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
          Your email address has been successfully confirmed. Redirecting you to your dashboard...
        </p>

        <div style={progressBarStyle}>
          <div style={progressFillStyle}></div>
        </div>

        <button onClick={() => router.push("/")} style={btnStyle}>
          Go to Dashboard
        </button>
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
  marginBottom: "24px",
};

const progressBarStyle = {
  width: "100%",
  height: "4px",
  backgroundColor: "var(--border)",
  borderRadius: "2px",
  marginBottom: "24px",
  overflow: "hidden",
};

const progressFillStyle = {
  width: "100%",
  height: "100%",
  backgroundColor: "var(--status-delivered)",
  borderRadius: "2px",
  animation: "shrink 3s linear forwards",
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
  border: "none",
  cursor: "pointer",
};
