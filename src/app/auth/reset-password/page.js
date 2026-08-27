"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      if (!supabase) {
        setError("Supabase is not configured.");
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password/update`,
      });

      if (error) {
        setError(error.message);
      } else {
        setSent(true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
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

        {sent ? (
          <>
            <div style={iconContainerStyle}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--status-delivered)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h2 style={successTitleStyle}>Check your email</h2>
            <p style={descStyle}>
              We sent a password reset link to <strong>{email}</strong>. Click the link in the email to set a new password.
            </p>
            <Link href="/login" style={linkStyle}>Back to Login</Link>
          </>
        ) : (
          <>
            <h2 style={subtitleStyle}>Reset your password</h2>
            <p style={descStyle}>
              Enter the email address associated with your account and we&apos;ll send you a link to reset your password.
            </p>

            {error && <div style={errorBannerStyle}>{error}</div>}

            <form onSubmit={handleSubmit} style={formStyle}>
              <div style={fieldStyle}>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <button type="submit" disabled={loading} style={submitBtnStyle}>
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>

            <p style={footerTextStyle}>
              Remember your password?{" "}
              <Link href="/login" style={linkStyle}>Sign in</Link>
            </p>
          </>
        )}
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
const cardStyle = { width: "100%", maxWidth: "420px", padding: "32px 28px" };
const brandStyle = { display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "4px" };
const titleStyle = { fontSize: "26px", fontWeight: "800", color: "var(--primary)" };
const subtitleStyle = { fontSize: "18px", fontWeight: "700", color: "var(--foreground)", marginBottom: "8px" };
const successTitleStyle = { fontSize: "20px", fontWeight: "700", color: "var(--foreground)", marginBottom: "8px" };
const descStyle = { fontSize: "14px", color: "var(--muted)", lineHeight: "1.6", marginBottom: "24px", textAlign: "center" };
const formStyle = { display: "flex", flexDirection: "column", gap: "16px" };
const fieldStyle = { display: "flex", flexDirection: "column", gap: "4px" };
const labelStyle = { fontSize: "12px", fontWeight: "600", color: "var(--foreground)" };
const inputStyle = { padding: "12px 14px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", backgroundColor: "var(--card)", fontSize: "14px", color: "var(--foreground)", outline: "none" };
const submitBtnStyle = { padding: "12px", borderRadius: "var(--radius-sm)", backgroundColor: "var(--primary)", color: "white", fontSize: "15px", fontWeight: "700", cursor: "pointer", border: "none", marginTop: "4px" };
const footerTextStyle = { textAlign: "center", fontSize: "13px", color: "var(--muted)", marginTop: "20px" };
const linkStyle = { color: "var(--accent)", fontWeight: "600", textDecoration: "none" };
const errorBannerStyle = { padding: "10px 14px", borderRadius: "var(--radius-sm)", backgroundColor: "#fef2f2", color: "var(--status-cancelled)", fontSize: "13px", fontWeight: "500", marginBottom: "8px" };
const iconContainerStyle = { width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "2px solid var(--status-delivered)" };
