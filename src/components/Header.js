"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/AppContext";
import { useRouter, usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";

export default function Header() {
  const { user, profile, notifications, markAllNotificationsRead, theme, toggleTheme, cart } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const roleLabel = {
    farmer: "Verified Farmer",
    driver: "Logistics Partner",
    manager: "Operations Manager",
    superadmin: "Super Admin",
    customer: "Customer",
  }[profile?.role] || "User";

  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && unreadCount > 0) markAllNotificationsRead();
  };

  const NavIcon = ({ href, badge, children }) => {
    const isActive = pathname === href || pathname.startsWith(href + "/");
    return (
      <button onClick={() => router.push(href)} className={`header-nav-icon${isActive ? " active" : ""}`}>
        {children}
        {badge > 0 && <span style={cartBadgeStyle}>{badge}</span>}
      </button>
    );
  };

  const renderMobileNav = () => {
    switch (profile?.role) {
      case "customer":
        return (
          <>
            <NavIcon href="/"><HomeIcon /></NavIcon>
            <NavIcon href="/orders"><OrderIcon /></NavIcon>
            <NavIcon href="/cart" badge={cartCount}><CartIcon /></NavIcon>
          </>
        );
      case "farmer":
        return (
          <>
            <NavIcon href="/dashboard"><DashIcon /></NavIcon>
            <NavIcon href="/dashboard/products"><ProductIcon /></NavIcon>
            <NavIcon href="/dashboard/orders"><OrderIcon /></NavIcon>
            <NavIcon href="/dashboard/earnings"><MoneyIcon /></NavIcon>
          </>
        );
      case "driver":
        return (
          <>
            <NavIcon href="/driver"><DashIcon /></NavIcon>
            <NavIcon href="/driver/earnings"><MoneyIcon /></NavIcon>
          </>
        );
      case "manager":
        return (
          <>
            <NavIcon href="/manager"><DashIcon /></NavIcon>
            <NavIcon href="/manager/merchants"><MerchantIcon /></NavIcon>
            <NavIcon href="/manager/orders"><OrderIcon /></NavIcon>
            <NavIcon href="/manager/promotions"><PromoIcon /></NavIcon>
          </>
        );
      case "superadmin":
        return (
          <>
            <NavIcon href="/admin"><DashIcon /></NavIcon>
            <NavIcon href="/admin/users"><UserIcon /></NavIcon>
            <NavIcon href="/admin/merchants"><MerchantIcon /></NavIcon>
            <NavIcon href="/admin/orders"><OrderIcon /></NavIcon>
            <NavIcon href="/admin/settings"><SettingsIcon /></NavIcon>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <header className="app-header glass-panel">
      <div style={logoContainerStyle}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transform: "rotate(-15deg)" }}>
          <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" fill="var(--primary)" />
          <path d="M12 3C8.5 7.5 7 10.5 7 13.5C7 16.54 9.46 19 12.5 19C15.54 19 18 16.54 18 13.5C18 10.5 16.5 7.5 12 3Z" fill="var(--accent)" opacity="0.85" />
        </svg>
        <span style={logoTextStyle}>Agri<span style={{ color: "var(--accent)" }}>Link</span></span>
      </div>

      <div style={actionsStyle}>
        <div className="header-nav-icons">{renderMobileNav()}</div>

        <button onClick={toggleTheme} className="theme-toggle" title="Toggle theme">
          {theme === "light" ? <MoonIcon /> : <SunIcon />}
        </button>

        {user ? (
          <>
            <div style={{ position: "relative" }}>
              <button onClick={handleToggleNotifications} style={iconBtnStyle}>
                <BellIcon />
                {unreadCount > 0 && <span style={badgeStyle}>{unreadCount}</span>}
              </button>
              {showNotifications && (
                <div style={dropdownStyle} className="premium-card">
                  <div style={dropdownHeaderStyle}>
                    <h4>Notifications</h4>
                    {unreadCount > 0 && <span style={unreadBadgeStyle}>{unreadCount} new</span>}
                  </div>
                  <div style={dropdownBodyStyle} className="no-scrollbar">
                    {notifications.length === 0 ? (
                      <p style={emptyNotifStyle}>No notifications yet.</p>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} style={notifItemStyle}>
                          <div style={notifBulletStyle}></div>
                          <div>
                            <h5 style={notifTitleStyle}>{notif.title}</h5>
                            <p style={notifMsgStyle}>{notif.message}</p>
                            <span style={notifTimeStyle}>{new Date(notif.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={userCardStyle} className="header-user-card">
              <div style={avatarStyle}>{profile?.full_name?.charAt(0) || "U"}</div>
              <div style={userInfoStyle} className="header-user-info">
                <h4 style={userNameStyle}>{profile?.full_name || "User"}</h4>
                <span style={userRoleStyle}>{roleLabel}</span>
              </div>
            </div>
          </>
        ) : (
          <div style={authBtnsStyle}>
            <button onClick={() => router.push("/login")} style={loginBtnStyle}>Sign In</button>
            <button onClick={() => router.push("/signup")} style={signupBtnStyle}>Sign Up</button>
          </div>
        )}
      </div>
    </header>
  );
}

// --- Icons ---
const HomeIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const OrderIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
const CartIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>;
const DashIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>;
const ProductIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg>;
const MoneyIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>;
const BellIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const MoonIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>;
const SunIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>;
const MerchantIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const PromoIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>;
const UserIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const SettingsIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;

// --- Styles ---
const logoContainerStyle = { display: "flex", alignItems: "center", gap: "8px" };
const logoTextStyle = { fontSize: "22px", fontWeight: "800", color: "var(--primary)", letterSpacing: "-0.02em" };
const actionsStyle = { display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" };
const iconBtnStyle = { cursor: "pointer", padding: "8px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", transition: "all 0.2s", backgroundColor: "var(--primary-light)", border: "1px solid var(--border)", color: "var(--foreground)" };
const badgeStyle = { position: "absolute", top: "-2px", right: "-2px", backgroundColor: "var(--status-cancelled)", color: "white", borderRadius: "50%", width: "18px", height: "18px", fontSize: "10px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" };
const cartBadgeStyle = { position: "absolute", top: "-2px", right: "-4px", backgroundColor: "var(--accent)", color: "white", borderRadius: "50%", width: "15px", height: "15px", fontSize: "9px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 4px rgba(0,100,48,0.2)" };
const userCardStyle = { display: "flex", alignItems: "center", gap: "10px", padding: "6px 14px 6px 6px", borderRadius: "30px", border: "1px solid var(--border)", backgroundColor: "var(--card)", maxWidth: "220px", flexShrink: 0 };
const avatarStyle = { width: "36px", height: "36px", borderRadius: "50%", backgroundColor: "var(--accent)", color: "white", fontSize: "16px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,100,48,0.15)", flexShrink: 0 };
const userInfoStyle = { display: "flex", flexDirection: "column", minWidth: 0 };
const userNameStyle = { fontSize: "13px", fontWeight: "600", color: "var(--foreground)", lineHeight: "1.2", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "140px" };
const userRoleStyle = { fontSize: "10px", color: "var(--muted)", fontWeight: "500" };
const dropdownStyle = { position: "absolute", top: "42px", right: "0", width: "min(320px, calc(100vw - 32px))", borderRadius: "16px", boxShadow: "var(--shadow-lg)", border: "1px solid var(--border)", overflow: "hidden", animation: "scaleIn 0.2s ease-out", backgroundColor: "var(--card)" };
const dropdownHeaderStyle = { padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "var(--primary-light)" };
const unreadBadgeStyle = { fontSize: "10px", backgroundColor: "var(--primary)", color: "white", padding: "2px 8px", borderRadius: "10px", fontWeight: "600" };
const dropdownBodyStyle = { maxHeight: "300px", overflowY: "auto", padding: "8px 0" };
const emptyNotifStyle = { textAlign: "center", padding: "24px", color: "var(--muted)", fontSize: "13px" };
const notifItemStyle = { padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", gap: "12px", alignItems: "flex-start" };
const notifBulletStyle = { width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "var(--accent)", marginTop: "7px", flexShrink: 0 };
const notifTitleStyle = { fontSize: "12px", fontWeight: "700", color: "var(--foreground)", marginBottom: "2px" };
const notifMsgStyle = { fontSize: "11px", color: "var(--muted)", lineHeight: "1.4", marginBottom: "4px" };
const notifTimeStyle = { fontSize: "9px", color: "var(--muted)", fontWeight: "500" };
const authBtnsStyle = { display: "flex", gap: "6px", alignItems: "center" };
const loginBtnStyle = { padding: "6px 14px", borderRadius: "var(--radius-sm)", border: "1px solid var(--primary)", backgroundColor: "transparent", color: "var(--primary)", fontSize: "12px", fontWeight: "600", cursor: "pointer" };
const signupBtnStyle = { padding: "6px 14px", borderRadius: "var(--radius-sm)", border: "none", backgroundColor: "var(--primary)", color: "white", fontSize: "12px", fontWeight: "600", cursor: "pointer" };
