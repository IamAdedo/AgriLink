"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/AppContext';
import { validateCart } from '@/lib/actions/cart';
import { initiatePayment } from '@/lib/actions/payment';

export default function CustomerCart() {
  const { cart, updateCartQuantity, removeFromCart, user, profile } = useApp();
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [address, setAddress] = useState('Plot 104, Wuse II, Abuja, Nigeria');
  const [promoCode, setPromoCode] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [pricing, setPricing] = useState({ subtotal: 0, delivery_fee: 0, platform_fee: 0, promotion_discount: 0, total: 0, promotion_applied: null });
  const [validating, setValidating] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [loading, setLoading] = useState(false);

  const runValidation = useCallback(async (code) => {
    if (cart.length === 0) {
      setPricing({ subtotal: 0, delivery_fee: 0, platform_fee: 0, promotion_discount: 0, total: 0, promotion_applied: null });
      return;
    }
    setValidating(true);
    const items = cart.map(i => ({ product_id: i.product.id, quantity: i.quantity }));
    const result = await validateCart(items, code || null, address);
    setValidating(false);
    if (result.error) {
      setPricing(prev => ({ ...prev, subtotal: cart.reduce((s, i) => s + i.product.price * i.quantity, 0), total: cart.reduce((s, i) => s + i.product.price * i.quantity, 0) }));
    } else {
      setPricing(result);
    }
  }, [cart, address]);

  useEffect(() => {
    runValidation(promoCode);
  }, [cart, address, promoCode, runValidation]);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoError('');
    setPromoSuccess('');
    const items = cart.map(i => ({ product_id: i.product.id, quantity: i.quantity }));
    const result = await validateCart(items, promoInput.trim(), address);
    if (result.error) {
      setPromoError(result.error);
    } else if (result.promotion_applied) {
      setPromoCode(promoInput.trim());
      setPromoSuccess(`Promo "${result.promotion_applied}" applied!`);
    } else {
      setPromoError('No promotion found for this code.');
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setPromoInput('');
    setPromoError('');
    setPromoSuccess('');
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || loading) return;

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    setCheckoutError('');
    setLoading(true);

    const cartItems = cart.map(i => ({ product_id: i.product.id, quantity: i.quantity }));
    const result = await initiatePayment({
      cartItems,
      promoCode: promoCode || null,
      deliveryAddress: address,
      customerEmail: user?.email || profile?.email || '',
      customerName: profile?.full_name || user?.email?.split('@')[0] || 'Customer',
      customerPhone: profile?.phone || '',
    });

    setLoading(false);
    if (result.error) {
      setCheckoutError(result.error);
    } else if (result.checkoutUrl) {
      window.location.href = result.checkoutUrl;
    }
  };

  return (
    <>
    <div style={containerStyle}>
      <h2 style={titleStyle}>Shopping Cart</h2>

      {cart.length === 0 ? (
        <div style={emptyCartStyle}>
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p style={emptyTextStyle}>Your cart is empty.</p>
          <button onClick={() => router.push('/')} style={shopBtnStyle}>Browse Products</button>
        </div>
      ) : (
        <div style={layoutStyle}>
          {/* Items List */}
          <div style={itemsSectionStyle}>
            <h3 style={sectionHeaderStyle}>Items</h3>
            <div style={itemsListStyle}>
              {cart.map((item) => (
                <div key={item.product.id} style={cartItemCardStyle} className="premium-card">
                  <img src={item.product.image_url || item.product.imageUrl} alt={item.product.title || item.product.name} style={itemImgStyle} />
                  <div style={itemDetailsStyle}>
                    <span style={itemVendorStyle}>{item.product.vendor_name || item.product.vendorName}</span>
                    <h4 style={itemNameStyle}>{item.product.title || item.product.name}</h4>
                    <span style={itemPriceStyle}>₦{item.product.price.toLocaleString()} / {item.product.unit}</span>
                  </div>
                  <div style={itemActionsStyle}>
                    <div style={quantityStyle}>
                      <button onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)} style={qtyBtnStyle}>-</button>
                      <span style={qtyValueStyle}>{item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)} style={qtyBtnStyle}>+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.product.id)} style={removeBtnStyle}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Address */}
            <h3 style={sectionHeaderStyle}>Delivery Address</h3>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={addressInputStyle}
              placeholder="Enter your complete delivery address in Abuja"
            />
          </div>

          {/* Pricing & Checkout Summary */}
          <div style={summarySectionStyle} className="premium-card">
            <h3 style={summaryHeaderStyle}>Checkout Summary</h3>
            <div style={summaryRowStyle}>
              <span>Subtotal</span>
              <span>₦{pricing.subtotal.toLocaleString()}</span>
            </div>
            <div style={summaryRowStyle}>
              <span>Delivery Fee</span>
              <span>{validating ? '...' : `₦${pricing.delivery_fee.toLocaleString()}`}</span>
            </div>
            <div style={summaryRowStyle}>
              <span>Platform Fee</span>
              <span>{validating ? '...' : `₦${pricing.platform_fee.toLocaleString()}`}</span>
            </div>
            {pricing.promotion_discount > 0 && (
              <div style={{ ...summaryRowStyle, color: 'var(--accent)' }}>
                <span>Promo Discount</span>
                <span>-₦{pricing.promotion_discount.toLocaleString()}</span>
              </div>
            )}

            {/* Promo Code */}
            <div style={promoContainerStyle}>
              {promoCode ? (
                <div style={promoAppliedStyle}>
                  <span style={promoTagStyle}>🏷 {promoCode}</span>
                  <button onClick={handleRemovePromo} style={promoRemoveBtnStyle}>✕</button>
                </div>
              ) : (
                <div style={promoInputWrapperStyle}>
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                    style={promoInputStyle}
                    placeholder="Enter promo code"
                  />
                  <button onClick={handleApplyPromo} style={promoApplyBtnStyle} disabled={validating || !promoInput.trim()}>
                    Apply
                  </button>
                </div>
              )}
              {promoError && <span style={promoErrorStyle}>{promoError}</span>}
              {promoSuccess && <span style={promoSuccessStyle}>{promoSuccess}</span>}
            </div>

            <hr style={dividerStyle} />
            <div style={totalRowStyle}>
              <span>Total</span>
              <span>{validating ? '...' : `₦${pricing.total.toLocaleString()}`}</span>
            </div>

            {checkoutError && (
              <p style={{ fontSize: '12px', color: 'var(--status-cancelled)', margin: 0 }}>{checkoutError}</p>
            )}

            {/* Secure Payment Info */}
            <div style={paymentCardStyle}>
              <div style={paymentHeaderStyle}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="2" y1="10" x2="22" y2="10"></line>
                </svg>
                <strong>Secure Payment via Monnify</strong>
              </div>
              <p style={paymentDescStyle}>Securely held in escrow. Payout occurs only after successful delivery verification.</p>
            </div>

            <button onClick={handleCheckout} style={{ ...checkoutBtnStyle, opacity: loading || validating ? 0.6 : 1 }} disabled={loading || validating}>
              {loading ? 'Processing...' : `Confirm & Pay ₦${pricing.total.toLocaleString()}`}
            </button>
          </div>
        </div>
      )}
    </div>

    {showAuthModal && (
      <div style={modalOverlayStyle} onClick={() => setShowAuthModal(false)}>
        <div style={modalContentStyle} className="premium-card" onClick={(e) => e.stopPropagation()}>
          <div style={modalIconStyle}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <h3 style={modalTitleStyle}>Sign in to continue</h3>
          <p style={modalDescStyle}>You need an account to place an order and track your deliveries.</p>
          <div style={modalBtnsStyle}>
            <button onClick={() => router.push('/login')} style={modalLoginBtnStyle}>Sign In</button>
            <button onClick={() => router.push('/signup')} style={modalSignupBtnStyle}>Create Account</button>
          </div>
          <button onClick={() => setShowAuthModal(false)} style={modalCloseBtnStyle}>Continue Browsing</button>
        </div>
      </div>
    )}
    </>
  );
}

const containerStyle = {
  padding: '85px 16px 85px 16px',
  maxWidth: '800px',
  margin: '0 auto',
  animation: 'fadeInUp 0.4s ease-out'
};

const titleStyle = {
  fontSize: '20px',
  fontWeight: '800',
  color: 'var(--foreground)',
  marginBottom: '20px',
  letterSpacing: '-0.02em'
};

const emptyCartStyle = {
  textAlign: 'center',
  padding: '60px 24px',
  color: 'var(--muted)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '12px'
};

const emptyTextStyle = {
  fontSize: '14px',
  fontWeight: '600'
};

const shopBtnStyle = {
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '10px 20px',
  borderRadius: '24px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  marginTop: '8px',
  boxShadow: 'var(--shadow-sm)'
};

const layoutStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '24px',
  alignItems: 'flex-start'
};

const itemsSectionStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '14px'
};

const sectionHeaderStyle = {
  fontSize: '14px',
  fontWeight: '800',
  color: 'var(--muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginTop: '10px'
};

const itemsListStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const cartItemCardStyle = {
  display: 'flex',
  alignItems: 'center',
  padding: '12px',
  gap: '14px'
};

const itemImgStyle = {
  width: '60px',
  height: '60px',
  borderRadius: 'var(--radius-sm)',
  objectFit: 'cover'
};

const itemDetailsStyle = {
  flex: 1,
  minWidth: 0
};

const itemVendorStyle = {
  fontSize: '9px',
  fontWeight: '600',
  color: 'var(--muted)',
  textTransform: 'uppercase'
};

const itemNameStyle = {
  fontSize: '13px',
  fontWeight: '700',
  color: 'var(--foreground)',
  lineHeight: '1.2',
  margin: '2px 0'
};

const itemPriceStyle = {
  fontSize: '12px',
  color: 'var(--primary)',
  fontWeight: '700'
};

const itemActionsStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '8px'
};

const quantityStyle = {
  display: 'flex',
  alignItems: 'center',
  border: '1px solid var(--border)',
  borderRadius: '16px',
  backgroundColor: 'var(--primary-light)',
  padding: '2px'
};

const qtyBtnStyle = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  backgroundColor: 'white',
  color: 'var(--primary)',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const qtyValueStyle = {
  fontSize: '13px',
  fontWeight: '700',
  padding: '0 8px',
  minWidth: '24px',
  textAlign: 'center'
};

const removeBtnStyle = {
  fontSize: '11px',
  color: 'var(--status-cancelled)',
  fontWeight: '600',
  cursor: 'pointer',
  background: 'none',
  border: 'none'
};

const addressInputStyle = {
  width: '100%',
  height: '70px',
  padding: '12px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)',
  backgroundColor: 'white',
  fontSize: '13px',
  resize: 'none',
  color: 'var(--foreground)'
};

const summarySectionStyle = {
  padding: '20px',
  backgroundColor: 'white',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const summaryHeaderStyle = {
  fontSize: '15px',
  fontWeight: '800',
  color: 'var(--foreground)',
  marginBottom: '4px'
};

const summaryRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '13px',
  color: 'var(--muted)',
  fontWeight: '500'
};

const dividerStyle = {
  border: 'none',
  borderTop: '1px solid var(--border)',
  margin: '4px 0'
};

const totalRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '16px',
  fontWeight: '800',
  color: 'var(--foreground)'
};

const promoContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const promoInputWrapperStyle = {
  display: 'flex',
  gap: '6px'
};

const promoInputStyle = {
  flex: 1,
  padding: '8px 12px',
  borderRadius: '12px',
  border: '1px solid var(--border)',
  fontSize: '12px',
  backgroundColor: 'var(--background)',
  color: 'var(--foreground)'
};

const promoApplyBtnStyle = {
  padding: '8px 14px',
  borderRadius: '12px',
  backgroundColor: 'var(--primary)',
  color: 'white',
  fontWeight: '700',
  fontSize: '12px',
  cursor: 'pointer',
  border: 'none'
};

const promoAppliedStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '6px 10px',
  borderRadius: '12px',
  backgroundColor: 'var(--primary-light)',
  border: '1px solid var(--primary)'
};

const promoTagStyle = {
  fontSize: '12px',
  fontWeight: '700',
  color: 'var(--primary)'
};

const promoRemoveBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--status-cancelled)',
  fontWeight: '700',
  cursor: 'pointer',
  fontSize: '12px'
};

const promoErrorStyle = {
  fontSize: '11px',
  color: 'var(--status-cancelled)',
  fontWeight: '600'
};

const promoSuccessStyle = {
  fontSize: '11px',
  color: 'var(--accent)',
  fontWeight: '600'
};

const paymentCardStyle = {
  backgroundColor: 'var(--primary-light)',
  padding: '12px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid rgba(0, 100, 48, 0.1)',
  marginTop: '8px'
};

const paymentHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '11px',
  color: 'var(--primary)',
  marginBottom: '4px'
};

const paymentDescStyle = {
  fontSize: '10px',
  color: 'var(--muted)',
  lineHeight: '1.3'
};

const checkoutBtnStyle = {
  width: '100%',
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '14px',
  borderRadius: '24px',
  fontWeight: '800',
  fontSize: '14px',
  cursor: 'pointer',
  border: 'none',
  boxShadow: 'var(--shadow-sm)',
  textAlign: 'center',
  marginTop: '10px'
};

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '24px'
};
const modalContentStyle = {
  width: '100%',
  maxWidth: '380px',
  padding: '32px 28px',
  textAlign: 'center',
  borderRadius: '20px'
};
const modalIconStyle = {
  width: '72px',
  height: '72px',
  borderRadius: '50%',
  backgroundColor: 'var(--primary-light)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '0 auto 16px',
  border: '2px solid var(--primary)'
};
const modalTitleStyle = {
  fontSize: '18px',
  fontWeight: '700',
  color: 'var(--foreground)',
  marginBottom: '8px'
};
const modalDescStyle = {
  fontSize: '13px',
  color: 'var(--muted)',
  lineHeight: '1.5',
  marginBottom: '24px'
};
const modalBtnsStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  marginBottom: '12px'
};
const modalLoginBtnStyle = {
  padding: '12px',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--primary)',
  color: 'white',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer',
  border: 'none'
};
const modalSignupBtnStyle = {
  padding: '12px',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'transparent',
  color: 'var(--primary)',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer',
  border: '2px solid var(--primary)'
};
const modalCloseBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--muted)',
  fontSize: '12px',
  cursor: 'pointer',
  padding: '4px 8px'
};
