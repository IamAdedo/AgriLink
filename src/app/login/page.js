"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/lib/actions/auth";

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={loadingStyle}><div style={spinnerStyle}></div></div>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const message = searchParams.get("message");
  const redirectTo = searchParams.get("redirect");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.target);
    if (redirectTo) formData.set("redirect", redirectTo);

    const result = await loginAction(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle} className="premium-card">
        <div style={brandStyle}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" fill="var(--primary)" />
            <path d="M12 3C8.5 7.5 7 10.5 7 13.5C7 16.54 9.46 19 12.5 19C15.54 19 18 16.54 18 13.5C18 10.5 16.5 7.5 12 3Z" fill="var(--accent)" opacity="0.85" />
          </svg>
          <h1 style={titleStyle}>Agri<span style={{ color: "var(--accent)" }}>Link</span></h1>
        </div>
        <p style={subtitleStyle}>Sign in to your account</p>

        {message === "check-email" && (
          <div style={successBannerStyle}>Check your email for a confirmation link.</div>
        )}
        {error && <div style={errorBannerStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <input type="hidden" name="redirect" value={redirectTo || ""} />

          <div style={fieldStyle}>
            <label style={labelStyle}>Email</label>
            <input
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Password</label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              style={inputStyle}
            />
            <div style={{ textAlign: "right", marginTop: "2px" }}>
              <Link href="/auth/reset-password" style={{ fontSize: "12px", color: "var(--accent)", textDecoration: "none" }}>Forgot password?</Link>
            </div>
          </div>

          <button type="submit" disabled={loading} style={submitBtnStyle}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p style={footerTextStyle}>
          Don&apos;t have an account?{" "}
          <Link href="/signup" style={linkStyle}>Create one</Link>
        </p>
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
  backgroundColor: "var(--background)"
};

const cardStyle = {
  width: "100%",
  maxWidth: "400px",
  padding: "32px 28px"
};

const brandStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  marginBottom: "4px"
};

const titleStyle = {
  fontSize: "26px",
  fontWeight: "800",
  color: "var(--primary)"
};

const subtitleStyle = {
  textAlign: "center",
  color: "var(--muted)",
  fontSize: "14px",
  marginBottom: "24px"
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "16px"
};

const fieldStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "4px"
};

const labelStyle = {
  fontSize: "12px",
  fontWeight: "600",
  color: "var(--foreground)"
};

const inputStyle = {
  padding: "12px 14px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--card)",
  fontSize: "14px",
  color: "var(--foreground)",
  outline: "none"
};

const submitBtnStyle = {
  padding: "12px",
  borderRadius: "var(--radius-sm)",
  backgroundColor: "var(--primary)",
  color: "white",
  fontSize: "15px",
  fontWeight: "700",
  cursor: "pointer",
  border: "none",
  marginTop: "4px"
};

const footerTextStyle = {
  textAlign: "center",
  fontSize: "13px",
  color: "var(--muted)",
  marginTop: "20px"
};

const linkStyle = {
  color: "var(--accent)",
  fontWeight: "600"
};

const errorBannerStyle = {
  padding: "10px 14px",
  borderRadius: "var(--radius-sm)",
  backgroundColor: "#fef2f2",
  color: "var(--status-cancelled)",
  fontSize: "13px",
  fontWeight: "500",
  marginBottom: "8px"
};

const successBannerStyle = {
  padding: "10px 14px",
  borderRadius: "var(--radius-sm)",
  backgroundColor: "#f0fdf4",
  color: "var(--status-delivered)",
  fontSize: "13px",
  fontWeight: "500",
  marginBottom: "8px"
};

const loadingStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "var(--background)"
};

const spinnerStyle = {
  width: "32px",
  height: "32px",
  border: "3px solid var(--border)",
  borderTopColor: "var(--primary)",
  borderRadius: "50%",
  animation: "pulse 1s infinite linear"
};
