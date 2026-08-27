"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const { profile, cart } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const TabBtn = ({ href, children }) => {
    const isActive = pathname === href || pathname.startsWith(href + "/");
    return (
      <button onClick={() => router.push(href)} className={`app-nav-item${isActive ? " active" : ""}`}>
        {children}
      </button>
    );
  };

  const renderCustomerTabs = () => (
    <>
      <TabBtn href="/"><SidebarIcon><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></SidebarIcon><span>Home</span></TabBtn>
      <TabBtn href="/orders"><SidebarIcon><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></SidebarIcon><span>Orders</span></TabBtn>
      <TabBtn href="/cart">
        <SidebarIcon><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></SidebarIcon>
        {cartCount > 0 && <span style={cartBadgeStyle}>{cartCount}</span>}
        <span>Cart</span>
      </TabBtn>
    </>
  );

  const renderFarmerTabs = () => (
    <>
      <TabBtn href="/dashboard"><SidebarIcon><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></SidebarIcon><span>Dashboard</span></TabBtn>
      <TabBtn href="/dashboard/products"><SidebarIcon><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></SidebarIcon><span>Products</span></TabBtn>
      <TabBtn href="/dashboard/orders"><SidebarIcon><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></SidebarIcon><span>Orders</span></TabBtn>
      <TabBtn href="/dashboard/earnings"><SidebarIcon><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></SidebarIcon><span>Earnings</span></TabBtn>
    </>
  );

  const renderDriverTabs = () => (
    <>
      <TabBtn href="/driver"><SidebarIcon><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="9"></line><line x1="9" y1="13" x2="15" y2="13"></line><line x1="9" y1="17" x2="11" y2="17"></line></SidebarIcon><span>Dashboard</span></TabBtn>
      <TabBtn href="/driver/earnings"><SidebarIcon><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></SidebarIcon><span>Earnings</span></TabBtn>
    </>
  );

  const renderManagerTabs = () => (
    <>
      <TabBtn href="/manager"><SidebarIcon><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></SidebarIcon><span>Dashboard</span></TabBtn>
      <TabBtn href="/manager/merchants"><SidebarIcon><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></SidebarIcon><span>Merchants</span></TabBtn>
      <TabBtn href="/manager/orders"><SidebarIcon><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></SidebarIcon><span>Orders</span></TabBtn>
      <TabBtn href="/manager/promotions"><SidebarIcon><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></SidebarIcon><span>Promos</span></TabBtn>
    </>
  );

  const renderAdminTabs = () => (
    <>
      <TabBtn href="/admin"><SidebarIcon><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></SidebarIcon><span>Dashboard</span></TabBtn>
      <TabBtn href="/admin/users"><SidebarIcon><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></SidebarIcon><span>Users</span></TabBtn>
      <TabBtn href="/admin/merchants"><SidebarIcon><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></SidebarIcon><span>Merchants</span></TabBtn>
      <TabBtn href="/admin/orders"><SidebarIcon><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></SidebarIcon><span>Orders</span></TabBtn>
      <TabBtn href="/admin/settings"><SidebarIcon><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09c-.658.003-1.25.396-1.51 1z"></path></SidebarIcon><span>Settings</span></TabBtn>
    </>
  );

  return (
    <nav className="app-nav glass-panel">
      {profile?.role === "customer" && renderCustomerTabs()}
      {profile?.role === "farmer" && renderFarmerTabs()}
      {profile?.role === "driver" && renderDriverTabs()}
      {profile?.role === "manager" && renderManagerTabs()}
      {profile?.role === "superadmin" && renderAdminTabs()}
    </nav>
  );
}

const SidebarIcon = ({ children }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;

const cartBadgeStyle = {
  position: "absolute",
  top: "4px",
  right: "calc(50% - 18px)",
  backgroundColor: "var(--accent)",
  color: "white",
  borderRadius: "50%",
  width: "16px",
  height: "16px",
  fontSize: "10px",
  fontWeight: "700",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 2px 4px rgba(0,100,48,0.2)",
};
