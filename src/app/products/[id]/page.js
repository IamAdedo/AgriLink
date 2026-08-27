"use client";

import React, { use, useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { getProductById, getProducts } from "@/lib/actions/data";
import Link from "next/link";

export default function ProductDetailPage({ params }) {
  const { id } = use(params);
  const { addToCart, updateCartQuantity, cart } = useApp();
  const [product, setProduct] = useState(null);
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const p = await getProductById(id);
      setProduct(p);
      if (p) {
        const all = await getProducts();
        setSuggested(
          all.filter(
            (item) => item.id !== p.id && (item.category === p.category || item.vendorId === p.merchant_id)
          )
        );
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: "120px 16px", textAlign: "center" }}>
        <div style={spinnerStyle}></div>
        <p style={{ color: "var(--muted)", marginTop: "12px" }}>Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={notFoundStyle}>
        <h2>Product not found</h2>
        <Link href="/" style={backLinkStyle}>Back to shop</Link>
      </div>
    );
  }

  const cartItem = cart.find((item) => item.product.id === product.id);

  return (
    <div style={pageStyle}>
      <Link href="/" style={backBarStyle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        Back
      </Link>

      <div style={heroImageWrapperStyle}>
        <img src={product.image_url} alt={product.title} style={heroImageStyle} />
        {product.is_seasonal && <span style={seasonalBadgeStyle}>Seasonal</span>}
      </div>

      <div style={detailSectionStyle}>
        <span style={vendorLabelStyle}>{product.vendorName}</span>
        <h1 style={titleStyle}>{product.title}</h1>
        <p style={descStyle}>{product.description}</p>

        <div style={metaRowStyle}>
          <MetaBlock label="Category" value={product.category} />
          <MetaBlock label="Unit" value={`per ${product.unit}`} />
          <MetaBlock
            label="Stock"
            value={
              product.stock_quantity === 0 ? 'Sold Out' :
              product.stock_quantity <= 10 ? `Only ${product.stock_quantity} left` :
              `${product.stock_quantity} available`
            }
            color={
              product.stock_quantity === 0 ? 'var(--status-cancelled)' :
              product.stock_quantity <= 10 ? 'var(--status-pending)' :
              'var(--status-delivered)'
            }
          />
        </div>

        <div style={priceBarStyle}>
          <div>
            <span style={priceStyle}>₦{Number(product.price).toLocaleString()}</span>
            <span style={unitLabelStyle}> / {product.unit}</span>
          </div>

          {product.stock_quantity > 0 ? (
            cartItem ? (
              <div style={stepperStyle}>
                <button
                  onClick={() => updateCartQuantity(product.id, cartItem.quantity - 1)}
                  style={stepperBtnStyle}
                >
                  −
                </button>
                <span style={stepperCountStyle}>{cartItem.quantity}</span>
                <button
                  onClick={() => updateCartQuantity(product.id, cartItem.quantity + 1)}
                  style={stepperBtnStyle}
                  disabled={cartItem.quantity >= product.stock_quantity}
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={() => addToCart(product, 1)}
                style={addBtnStyle}
              >
                + Add to Cart
              </button>
            )
          ) : (
            <span style={soldOutTextStyle}>Sold Out</span>
          )}
        </div>
      </div>

      {suggested.length > 0 && (
        <div style={suggestedSectionStyle}>
          <h3 style={suggestedTitleStyle}>You might also like</h3>
          <div style={suggestedGridStyle}>
            {suggested.map(item => {
              return (
                <Link key={item.id} href={`/products/${item.id}`} style={suggestedCardStyle}>
                  <div style={suggestedImgWrapperStyle}>
                    <img src={item.image_url} alt={item.title} style={suggestedImgStyle} />
                  </div>
                  <div style={suggestedCardBodyStyle}>
                    <span style={suggestedVendorStyle}>{item.vendorName}</span>
                    <h4 style={suggestedNameStyle}>{item.title}</h4>
                    <div style={suggestedFooterStyle}>
                      <span style={suggestedPriceStyle}>₦{Number(item.price).toLocaleString()}</span>
                      <span style={suggestedUnitStyle}>/ {item.unit}</span>
                    </div>
                    {item.stock_quantity === 0 && <span style={suggestedSoldOutStyle}>Sold Out</span>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function MetaBlock({ label, value, color }) {
  return (
    <div style={metaItemStyle}>
      <span style={metaLabelStyle}>{label}</span>
      <span style={{ ...metaValueStyle, ...(color ? { color } : {}) }}>{value}</span>
    </div>
  );
}

const spinnerStyle = {
  width: '32px',
  height: '32px',
  border: '3px solid var(--border)',
  borderTopColor: 'var(--primary)',
  borderRadius: '50%',
  animation: 'pulse 1s infinite linear',
  margin: '0 auto'
};

const pageStyle = {
  padding: '85px 16px 100px',
  maxWidth: '800px',
  margin: '0 auto',
  animation: 'fadeInUp 0.3s ease-out'
};

const notFoundStyle = {
  padding: '120px 16px',
  textAlign: 'center',
  color: 'var(--muted)'
};

const backLinkStyle = {
  color: 'var(--primary)',
  fontWeight: '600',
  textDecoration: 'none',
  fontSize: '14px'
};

const backBarStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  color: 'var(--muted)',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
  marginBottom: '16px',
  cursor: 'pointer'
};

const heroImageWrapperStyle = {
  position: 'relative',
  width: '100%',
  height: '280px',
  borderRadius: 'var(--radius-md)',
  overflow: 'hidden',
  backgroundColor: 'var(--primary-light)',
  marginBottom: '20px'
};

const heroImageStyle = {
  width: '100%',
  height: '100%',
  objectFit: 'cover'
};

const seasonalBadgeStyle = {
  position: 'absolute',
  top: '12px',
  left: '12px',
  backgroundColor: 'var(--accent)',
  color: 'white',
  fontSize: '11px',
  fontWeight: '800',
  padding: '4px 12px',
  borderRadius: '12px'
};

const detailSectionStyle = {
  padding: '0 0 24px',
  borderBottom: '1px solid var(--border)'
};

const vendorLabelStyle = {
  fontSize: '11px',
  color: 'var(--muted)',
  fontWeight: '600',
  textTransform: 'uppercase',
  display: 'block',
  marginBottom: '4px'
};

const titleStyle = {
  fontSize: '24px',
  fontWeight: '800',
  color: 'var(--foreground)',
  lineHeight: '1.2',
  marginBottom: '8px'
};

const descStyle = {
  fontSize: '14px',
  color: 'var(--muted)',
  lineHeight: '1.6',
  marginBottom: '16px'
};

const metaRowStyle = {
  display: 'flex',
  gap: '24px',
  marginBottom: '20px'
};

const metaItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px'
};

const metaLabelStyle = {
  fontSize: '10px',
  fontWeight: '600',
  color: 'var(--muted)',
  textTransform: 'uppercase'
};

const metaValueStyle = {
  fontSize: '14px',
  fontWeight: '700',
  color: 'var(--foreground)'
};

const priceBarStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: 'var(--primary-light)',
  padding: '16px',
  borderRadius: 'var(--radius-md)'
};

const priceStyle = {
  fontSize: '26px',
  fontWeight: '800',
  color: 'var(--primary)'
};

const unitLabelStyle = {
  fontSize: '14px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const stepperStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  backgroundColor: 'var(--primary)',
  borderRadius: '24px',
  padding: '4px'
};

const stepperBtnStyle = {
  width: '38px',
  height: '38px',
  borderRadius: '50%',
  backgroundColor: 'transparent',
  color: 'white',
  fontSize: '20px',
  fontWeight: '700',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  border: 'none'
};

const stepperCountStyle = {
  color: 'white',
  fontSize: '16px',
  fontWeight: '700',
  minWidth: '28px',
  textAlign: 'center'
};

const addBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '12px 28px',
  borderRadius: '24px',
  fontSize: '15px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  boxShadow: '0 4px 12px rgba(0,100,48,0.2)'
};

const soldOutTextStyle = {
  fontSize: '14px',
  fontWeight: '700',
  color: 'var(--status-cancelled)'
};

const suggestedSectionStyle = {
  marginTop: '32px'
};

const suggestedTitleStyle = {
  fontSize: '17px',
  fontWeight: '800',
  color: 'var(--foreground)',
  marginBottom: '14px'
};

const suggestedGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
  gap: '12px'
};

const suggestedCardStyle = {
  backgroundColor: 'white',
  borderRadius: 'var(--radius-md)',
  overflow: 'hidden',
  border: '1px solid var(--border)',
  textDecoration: 'none',
  display: 'flex',
  flexDirection: 'column',
  transition: 'box-shadow 0.2s'
};

const suggestedImgWrapperStyle = {
  height: '100px',
  backgroundColor: 'var(--primary-light)',
  overflow: 'hidden'
};

const suggestedImgStyle = {
  width: '100%',
  height: '100%',
  objectFit: 'cover'
};

const suggestedCardBodyStyle = {
  padding: '10px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px'
};

const suggestedVendorStyle = {
  fontSize: '9px',
  color: 'var(--muted)',
  fontWeight: '600',
  textTransform: 'uppercase'
};

const suggestedNameStyle = {
  fontSize: '13px',
  fontWeight: '700',
  color: 'var(--foreground)',
  lineHeight: '1.2'
};

const suggestedFooterStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: '2px',
  marginTop: '4px'
};

const suggestedPriceStyle = {
  fontSize: '14px',
  fontWeight: '800',
  color: 'var(--primary)'
};

const suggestedUnitStyle = {
  fontSize: '9px',
  color: 'var(--muted)'
};

const suggestedSoldOutStyle = {
  fontSize: '9px',
  fontWeight: '700',
  color: 'var(--status-cancelled)',
  marginTop: '2px'
};
