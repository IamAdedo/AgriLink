"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { getProducts } from "@/lib/actions/data";
import { useMediaQuery } from "@/lib/useMediaQuery";
import Link from "next/link";

export default function CustomerHome() {
  const { addToCart, updateCartQuantity, cart } = useApp();
  const isMobile = useMediaQuery('(max-width: 480px)');
  const isSmallMobile = useMediaQuery('(max-width: 380px)');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const categories = ["All", "Vegetables", "Fruits", "Grains", "Dairy"];

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    async function fetchAiSuggestions() {
      setAiLoading(true);
      try {
        const response = await fetch("/api/ai-suggest?role=customer");
        const data = await response.json();
        setAiSuggestions(data.suggestions);
      } catch {
        setAiSuggestions([
          { title: "Tomato & Pepper Stew Combo", desc: "Get 2kg Fresh Tomatoes and 1kg Pepper for the perfect traditional stew.", discount: "Save 10%" },
          { title: "Sweet Corn & Butter Breakfast", desc: "Combine fresh yellow maize with organic farm butter.", discount: "Highly Recommended" },
        ]);
      } finally {
        setAiLoading(false);
      }
    }
    fetchAiSuggestions();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.vendorName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div style={{ padding: "100px 16px", textAlign: "center" }}>
        <div style={spinnerStyle}></div>
        <p style={{ color: "var(--muted)", marginTop: "12px" }}>Loading fresh produce...</p>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {/* AI Suggestions Panel */}
      {aiSuggestions && aiSuggestions.length > 0 && (
        <div style={aiPanelStyle}>
          <div style={aiHeaderStyle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
              <path d="M2 17l10 5 10-5"></path>
              <path d="M2 12l10 5 10-5"></path>
            </svg>
            <span style={aiTitleStyle}>AI Picks for You</span>
          </div>
          <div style={aiScrollStyle} className="no-scrollbar">
            {aiSuggestions.map((s, i) => (
              <div key={i} style={aiItemStyle}>
                <strong style={aiItemTitleStyle}>{s.title}</strong>
                <p style={aiItemDescStyle}>{s.desc}</p>
                {s.discount && <span style={aiBadgeStyle}>{s.discount}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div style={searchContainerStyle}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          placeholder="Search fresh farm produce..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={searchInputStyle}
        />
      </div>

      {/* Category Chips */}
      <div style={categoryContainerStyle} className="no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              ...categoryBtnStyle,
              ...(selectedCategory === cat ? activeCategoryBtnStyle : {}),
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <p style={emptyGridStyle}>No matching produce found nearby.</p>
      ) : (
        <div style={{ ...gridStyle, gridTemplateColumns: isSmallMobile ? '1fr' : isMobile ? 'repeat(2, 1fr)' : gridStyle.gridTemplateColumns }}>
          {filteredProducts.map((prod) => {
            const cartItem = cart.find((item) => item.product.id === prod.id);
            return (
              <div key={prod.id} className="premium-card" style={productCardStyle}>
                <Link href={`/products/${prod.id}`} style={cardImageLinkStyle}>
                  <div style={cardImageWrapperStyle}>
                    <img src={prod.image_url} alt={prod.title} style={productImgStyle} />
                    {prod.is_seasonal && <span style={seasonalBadgeStyle}>Seasonal</span>}
                  </div>
                  <div style={cardBodyStyle}>
                    <span style={vendorNameStyle}>{prod.vendorName}</span>
                    <h4 style={productNameStyle}>{prod.title}</h4>
                    <p style={productDescStyle}>{prod.description}</p>
                    <div style={priceContainerStyle}>
                      <span style={priceStyle}>₦{Number(prod.price).toLocaleString()}</span>
                      <span style={unitStyle}>/ {prod.unit}</span>
                    </div>
                  </div>
                </Link>
                <div style={cardFooterControlsStyle} onClick={(e) => e.stopPropagation()}>
                  {prod.stock_quantity === 0 ? (
                    <span style={outOfStockStyle}>Sold Out</span>
                  ) : cartItem ? (
                    <div style={stepperContainerStyle}>
                      <button
                        onClick={() => updateCartQuantity(prod.id, cartItem.quantity - 1)}
                        style={stepperBtnStyle}
                      >
                        −
                      </button>
                      <span style={stepperCountStyle}>{cartItem.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(prod.id, cartItem.quantity + 1)}
                        style={stepperBtnStyle}
                        disabled={cartItem.quantity >= prod.stock_quantity}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => addToCart(prod, 1)} style={addBtnStyle} title="Add to Cart">
                      +
                    </button>
                  )}
                  <div style={stockTextStyle}>
                    {prod.stock_quantity <= 10 && prod.stock_quantity > 0 ? (
                      <span style={lowStockStyle}>Only {prod.stock_quantity} left!</span>
                    ) : (
                      <span style={inStockStyle}>In stock</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const containerStyle = { padding: "85px 16px 100px", maxWidth: "1200px", margin: "0 auto" };
const spinnerStyle = { width: "32px", height: "32px", border: "3px solid var(--border)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "pulse 1s infinite linear", margin: "0 auto" };
const searchContainerStyle = { display: "flex", alignItems: "center", gap: "8px", backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 14px", marginBottom: "14px" };
const searchInputStyle = { flex: 1, border: "none", background: "none", fontSize: "14px", color: "var(--foreground)", outline: "none" };
const categoryContainerStyle = { display: "flex", gap: "8px", overflowX: "auto", marginBottom: "16px", paddingBottom: "4px" };
const categoryBtnStyle = { padding: "8px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", border: "1px solid var(--border)", backgroundColor: "var(--card)", color: "var(--muted)", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s" };
const activeCategoryBtnStyle = { backgroundColor: "var(--primary)", color: "white", borderColor: "var(--primary)" };
const gridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "16px" };
const productCardStyle = { overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" };
const cardImageLinkStyle = { textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column", flex: 1, cursor: "pointer" };
const cardImageWrapperStyle = { position: "relative", height: "140px", backgroundColor: "var(--primary-light)", overflow: "hidden" };
const productImgStyle = { width: "100%", height: "100%", objectFit: "cover" };
const seasonalBadgeStyle = { position: "absolute", top: "8px", left: "8px", backgroundColor: "var(--accent)", color: "white", fontSize: "10px", fontWeight: "700", padding: "3px 10px", borderRadius: "10px" };
const cardBodyStyle = { padding: "12px", display: "flex", flexDirection: "column", flex: 1 };
const vendorNameStyle = { fontSize: "10px", color: "var(--muted)", fontWeight: "600", textTransform: "uppercase" };
const productNameStyle = { fontSize: "15px", fontWeight: "700", color: "var(--foreground)", lineHeight: "1.3", marginTop: "2px" };
const productDescStyle = { fontSize: "11px", color: "var(--muted)", lineHeight: "1.4", marginTop: "4px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" };
const priceContainerStyle = { display: "flex", alignItems: "baseline", gap: "2px", marginTop: "8px" };
const priceStyle = { fontSize: "15px", fontWeight: "800", color: "var(--primary)" };
const unitStyle = { fontSize: "9px", color: "var(--muted)", fontWeight: "500" };
const cardFooterControlsStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 12px 12px", marginTop: "auto" };
const addBtnStyle = { width: "28px", height: "28px", borderRadius: "50%", backgroundColor: "var(--primary)", color: "white", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: "none" };
const outOfStockStyle = { fontSize: "10px", color: "var(--status-cancelled)", fontWeight: "700" };
const stockTextStyle = { fontSize: "10px", marginTop: "6px" };
const lowStockStyle = { color: "var(--status-pending)", fontWeight: "700" };
const inStockStyle = { color: "var(--status-delivered)", fontWeight: "600" };
const emptyGridStyle = { textAlign: "center", padding: "36px 0", color: "var(--muted)", fontSize: "14px" };
const stepperContainerStyle = { display: "flex", alignItems: "center", gap: "2px", backgroundColor: "var(--primary)", borderRadius: "20px", padding: "2px" };
const stepperBtnStyle = { width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "transparent", color: "white", fontSize: "16px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: "none" };
const stepperCountStyle = { color: "white", fontSize: "13px", fontWeight: "700", minWidth: "20px", textAlign: "center" };
const aiPanelStyle = { padding: "16px", background: "linear-gradient(135deg, #ffffff, var(--primary-light))", border: "1px solid rgba(0,100,48,0.1)", marginBottom: "16px", borderRadius: "var(--radius-md)" };
const aiHeaderStyle = { display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" };
const aiTitleStyle = { fontSize: "14px", fontWeight: "800", color: "var(--primary)" };
const aiScrollStyle = { display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "4px" };
const aiItemStyle = { minWidth: "200px", padding: "12px", backgroundColor: "white", borderRadius: "12px", border: "1px solid var(--border)", flexShrink: 0 };
const aiItemTitleStyle = { fontSize: "12px", color: "var(--foreground)" };
const aiItemDescStyle = { fontSize: "11px", color: "var(--muted)", lineHeight: "1.4", marginTop: "4px" };
const aiBadgeStyle = { display: "inline-block", marginTop: "6px", fontSize: "9px", fontWeight: "700", color: "var(--accent)", backgroundColor: "var(--accent-light)", padding: "2px 8px", borderRadius: "8px" };
