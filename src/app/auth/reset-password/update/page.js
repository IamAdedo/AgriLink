"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Supabase sets the recovery session via hash fragment or query params
    // The SDK handles this automatically when the page loads
    async function checkSession() {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        if (!supabase) {
          setError("Supabase is not configured.");
          setReady(true);
          return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError("Invalid or expired reset link. Please request a new one.");
        }
        setReady(true);
      } catch {
        setError("Could not verify session.");
        setReady(true);
      }
    }
    checkSession();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle} className="premium-card">
          <div style={spinnerStyle}></div>
          <p style={{ color: "var(--muted)", marginTop: "12px", fontSize: "14px" }}>Verifying reset link...</p>
        </div>
      </div>
    );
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

        {success ? (
          <>
            <div style={iconContainerStyle}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--status-delivered)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h2 style={successTitleStyle}>Password Updated!</h2>
            <p style={descStyle}>
              Your password has been successfully changed. You can now sign in with your new password.
            </p>
            <Link href="/login" style={submitBtnStyle}>
              Sign In
            </Link>
          </>
        ) : (
          <>
            <h2 style={subtitleStyle}>Set new password</h2>
            <p style={descStyle}>Enter your new password below.</p>

            {error && <div style={errorBannerStyle}>{error}</div>}

            <form onSubmit={handleSubmit} style={formStyle}>
              <div style={fieldStyle}>
                <label style={labelStyle}>New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>Confirm Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <button type="submit" disabled={loading} style={submitBtnStyle}>
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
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
const cardStyle = { width: "100%", maxWidth: "420px", padding: "32px 28px", textAlign: "center" };
const brandStyle = { display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "4px" };
const titleStyle = { fontSize: "26px", fontWeight: "800", color: "var(--primary)" };
const subtitleStyle = { fontSize: "18px", fontWeight: "700", color: "var(--foreground)", marginBottom: "8px" };
const successTitleStyle = { fontSize: "20px", fontWeight: "700", color: "var(--foreground)", marginBottom: "8px" };
const descStyle = { fontSize: "14px", color: "var(--muted)", lineHeight: "1.6", marginBottom: "24px" };
const formStyle = { display: "flex", flexDirection: "column", gap: "16px", textAlign: "left" };
const fieldStyle = { display: "flex", flexDirection: "column", gap: "4px" };
const labelStyle = { fontSize: "12px", fontWeight: "600", color: "var(--foreground)" };
const inputStyle = { padding: "12px 14px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", backgroundColor: "var(--card)", fontSize: "14px", color: "var(--foreground)", outline: "none" };
const submitBtnStyle = { display: "inline-block", padding: "12px 32px", borderRadius: "var(--radius-sm)", backgroundColor: "var(--primary)", color: "white", fontSize: "15px", fontWeight: "700", cursor: "pointer", border: "none", textDecoration: "none", textAlign: "center", marginTop: "4px" };
const errorBannerStyle = { padding: "10px 14px", borderRadius: "var(--radius-sm)", backgroundColor: "#fef2f2", color: "var(--status-cancelled)", fontSize: "13px", fontWeight: "500", marginBottom: "8px" };
const iconContainerStyle = { width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "2px solid var(--status-delivered)" };
const spinnerStyle = { width: "32px", height: "32px", border: "3px solid var(--border)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "pulse 1s infinite linear", margin: "0 auto" };
