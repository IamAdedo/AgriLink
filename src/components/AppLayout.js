"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";

export default function AppLayout({ children }) {
  const { isLoaded } = useApp();

  if (!isLoaded) {
    return (
      <div style={loadingStyle}>
        <div style={spinnerStyle}></div>
        <h3 style={{ fontSize: "18px", fontWeight: 800, color: "var(--primary)", marginTop: "8px" }}>
          Loading AgriLink...
        </h3>
      </div>
    );
  }

  return (
    <div className="app-layout-root">
      <Header />
      <main className="app-main-frame">{children}</main>
      <Navbar />
    </div>
  );
}

const loadingStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  backgroundColor: "var(--background)",
};

const spinnerStyle = {
  width: "40px",
  height: "40px",
  border: "4px solid var(--border)",
  borderTopColor: "var(--primary)",
  borderRadius: "50%",
  animation: "pulse 1s infinite linear",
};
