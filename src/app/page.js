"use client";

import React, { useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import CustomerHome from "@/components/CustomerHome";

export default function Home() {
  const { isLoaded, user, profile } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && user && profile) {
      switch (profile.role) {
        case "farmer":
          router.replace("/dashboard");
          break;
        case "driver":
          router.replace("/driver");
          break;
        case "manager":
          router.replace("/manager");
          break;
        case "superadmin":
          router.replace("/admin");
          break;
      }
    }
  }, [isLoaded, user, profile, router]);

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
    <AppLayout>
      <CustomerHome />
    </AppLayout>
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
