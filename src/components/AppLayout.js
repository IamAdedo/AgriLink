"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import { logoutAction } from "@/lib/actions/auth";

export default function AppLayout({ children }) {
  const { isLoaded, user, profile } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !user) {
      router.push("/login");
    }
  }, [isLoaded, user, router]);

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

  if (!user) return null;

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
