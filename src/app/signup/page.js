"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signupAction } from "@/lib/actions/auth";

export default function SignupPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.target);
    const result = await signupAction(formData);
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
        <p style={subtitleStyle}>Create your account</p>

        {error && <div style={errorBannerStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Full Name</label>
            <input
              name="full_name"
              type="text"
              required
              placeholder="Amina Bello"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Phone (optional)</label>
            <input
              name="phone"
              type="tel"
              placeholder="+234 803 123 4567"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>I am a</label>
            <select name="role" style={inputStyle}>
              <option value="customer">Customer</option>
              <option value="farmer">Farmer</option>
              <option value="driver">Driver</option>
              <option value="manager">Manager</option>
            </select>
          </div>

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
              minLength={6}
              placeholder="At least 6 characters"
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={loading} style={submitBtnStyle}>
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p style={footerTextStyle}>
          Already have an account?{" "}
          <Link href="/login" style={linkStyle}>Sign in</Link>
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
  gap: "14px"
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
