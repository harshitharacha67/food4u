
import emailjs from "@emailjs/browser";
import confetti from "canvas-confetti";
import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  clearCart,
  decreaseQuantity,
  addToCart,
  removeFromCart
} from "./CartSlice.js";

import { apiRequest } from "./api.js";
import { toast } from "react-toastify";
import "./cart.css";

export default function Cart({ user }) {
  const items = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [upiReference, setUpiReference] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");

  // Order success popup
  const [showSuccess, setShowSuccess] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState("");

  const upiId = import.meta.env.VITE_UPI_ID || "";

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const shipping = 0;
  const platformFee = items.length > 0 ? 5 : 0;
  const tax = 0;

  const discount =
    appliedCoupon === "FOOD10"
      ? subtotal * 0.10
      : appliedCoupon === "WELCOME50"
      ? Math.min(50, subtotal)
      : 0;

  const total = Math.max(
    0,
    subtotal + shipping + platformFee + tax - discount
  );

  const upiPaymentLink =
    `upi://pay?pa=${encodeURIComponent(upiId)}` +
    `&pn=Food4U&am=${total.toFixed(2)}&cu=INR` +
    `&tn=Food4U%20order`;

  function applyCoupon() {
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      toast.info("Please enter a coupon code.");
      return;
    }

    if (code !== "FOOD10" && code !== "WELCOME50") {
      toast.error("Invalid coupon code.");
      return;
    }

    setAppliedCoupon(code);
    toast.success(`${code} applied successfully!`);
  }

  function removeCoupon() {
    setAppliedCoupon("");
    setCouponCode("");
    toast.info("Coupon removed.");
  }

  function remove(item) {
    dispatch(
      removeFromCart({
        id: item.id,
        category: item.category
      })
    );

    toast.info(`${item.name} removed from cart.`);
  }

  // Celebrate when the user clicks OKAY
  function celebrateOrder() {
    confetti({
      particleCount: 180,
      spread: 110,
      startVelocity: 45,
      origin: { y: 0.65 }
    });

    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 140,
        startVelocity: 35,
        origin: { y: 0.55 }
      });
    }, 350);

    setShowSuccess(false);
  }

  async function placeOrder() {
    if (!items.length) {
      toast.info("Your cart is empty.");
      return;
    }

    if (!user) {
      toast.info("Please log in before placing your order.");
      return;
    }

    if (!phone.trim() || !address.trim()) {
      toast.info("Please enter your phone number and address.");
      return;
    }

    if (!customerEmail.trim()) {
      toast.info("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      toast.info("Please enter a valid email address.");
      return;
    }

    if (paymentMethod === "upi" && !upiReference.trim()) {
      toast.info("Please enter your UPI transaction reference number.");
      return;
    }

    setPlacing(true);

    try {
      // STEP 1: Save order in backend
      const result = await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          items,
          phone,
          address,
          paymentMethod,
          upiReference: upiReference.trim(),
          subtotal,
          shipping,
          platformFee,
          tax,
          discount,
          couponCode: appliedCoupon,
          total
        })
      });

      const orderId = result?.order?.id || "N/A";

      // STEP 2: Save order information for the tracking page
      const trackingOrder = {
        id: orderId,
        items: [...items],
        phone,
        address,
        total,
        paymentMethod,
        status: "Order Placed",
        createdAt: new Date().toISOString()
      };

      localStorage.setItem(
        "food4uLatestOrder",
        JSON.stringify(trackingOrder)
      );

      // STEP 3: Send Food4U order confirmation email
      let emailSent = false;

      try {
        const emailParams = {
          order_id: orderId,

          name:
            user?.name ||
            user?.username ||
            "Food4U Customer",

          email: customerEmail.trim(),

          orders: items.map((item) => ({
            name: item.name,
            price: (
              Number(item.price) * item.quantity
            ).toFixed(2),
            units: item.quantity
          })),

          cost: {
            shipping: shipping.toFixed(2),
            platform_fee: platformFee.toFixed(2),
            tax: tax.toFixed(2),
            discount: discount.toFixed(2),
            total: total.toFixed(2)
          },

          coupon_code: appliedCoupon || "No coupon applied",

          payment_method:
            paymentMethod === "cod"
              ? "Cash on Delivery"
              : "UPI",

          phone,
          address
        };

        console.log("Starting Food4U EmailJS request...");
        console.log("Using template: template_2jmzrus");

        const response = await emailjs.send(
          "service_txcfq3p",
          "template_2jmzrus",
          emailParams,
          "lx-_pCOTTHjN7A48U"
        );

        console.log("EmailJS SUCCESS:", response);

        if (response.status === 200) {
          emailSent = true;
        }
      } catch (emailError) {
        console.error("EMAILJS FAILED:", emailError);
        console.error("Error status:", emailError.status);
        console.error("Error text:", emailError.text);
      }

      // STEP 4: Clear cart after backend order succeeds
      dispatch(clearCart());

      setPhone("");
      setAddress("");
      setUpiReference("");
      setCustomerEmail("");
      setCouponCode("");
      setAppliedCoupon("");

      // Show order success popup
      setSuccessOrderId(orderId);
      setShowSuccess(true);

      if (emailSent) {
        toast.success("Confirmation email sent successfully!");
      } else {
        toast.error(
          "Order placed, but confirmation email failed."
        );
      }
    } catch (error) {
      console.error("Order error:", error);
      toast.error(error.message || "Unable to place order.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="cart-page">
      <div className="page-heading">
        <span className="eyebrow">YOUR SELECTION</span>
        <h1>Your cart</h1>
        <p>A little happiness, ready to be delivered.</p>
      </div>

      {!items.length ? (
        <div className="empty-cart">
          <div className="empty-icon">♡</div>
          <h2>Your cart is waiting</h2>
          <p>Add something delicious and it will appear here.</p>

          <Link className="primary-btn inline-btn" to="/veg">
            Explore the menu
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <article
                className="cart-item"
                key={`${item.category}-${item.id}`}
              >
                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <span className="item-category">
                    {String(item.category).toUpperCase()}
                  </span>

                  <h3>{item.name}</h3>
                  <p>₹{item.price} each</p>

                  <div className="quantity-control">
                    <button
                      onClick={() =>
                        dispatch(
                          decreaseQuantity({
                            id: item.id,
                            category: item.category
                          })
                        )
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => dispatch(addToCart(item))}>
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-end">
                  <strong>
                    ₹{(
                      Number(item.price) * item.quantity
                    ).toFixed(2)}
                  </strong>

                  <button
                    className="remove-btn"
                    onClick={() => remove(item)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="order-summary">
            <span className="eyebrow">ORDER SUMMARY</span>
            <h2>Order total</h2>

            <div className="summary-row">
              <span>Items ({count})</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <span className="free-label">Free</span>
            </div>

            <div className="summary-row">
              <span>Platform Fee</span>
              <span>₹{platformFee.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Taxes</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>

            {/* Coupon Section */}
            <div className="coupon-section">
              <h3>Apply Coupon</h3>

              <div className="coupon-input-row">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) =>
                    setCouponCode(e.target.value.toUpperCase())
                  }
                  disabled={!!appliedCoupon}
                />

                {!appliedCoupon ? (
                  <button type="button" onClick={applyCoupon}>
                    Apply
                  </button>
                ) : (
                  <button type="button" onClick={removeCoupon}>
                    Remove
                  </button>
                )}
              </div>

              {appliedCoupon && (
                <p className="coupon-success">
                  {appliedCoupon} applied! You saved ₹
                  {discount.toFixed(2)}.
                </p>
              )}

              <p className="checkout-hint">
                Available coupons: FOOD10 and WELCOME50
              </p>
            </div>

            {discount > 0 && (
              <div className="summary-row">
                <span>Coupon Discount</span>
                <span className="free-label">
                  -₹{discount.toFixed(2)}
                </span>
              </div>
            )}

            <div className="summary-total">
              <span>Total</span>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

            {/* Delivery Details */}
            <div className="payment-section">
              <h3>Delivery details</h3>

              {!user && (
                <p className="checkout-hint">
                  Please <Link to="/login">log in</Link> to order.
                </p>
              )}

              <label htmlFor="order-phone">Phone number</label>

              <input
                id="order-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                placeholder="10-digit phone number"
              />

              <label htmlFor="order-address">Delivery address</label>

              <textarea
                id="order-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows="3"
                placeholder="Enter your delivery address"
              />

              <label htmlFor="customer-email">
                📧 Email for order confirmation
              </label>

              <input
                id="customer-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Enter your email"
              />

              {/* Payment Method */}
              <div className="payment-choice">
                <h3>Payment method</h3>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                  Cash on Delivery
                </label>

                {upiId && (
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "upi"}
                      onChange={() => setPaymentMethod("upi")}
                    />
                    Pay using UPI
                  </label>
                )}

                {paymentMethod === "upi" && (
                  <div className="upi-details">
                    <p>
                      Pay <strong>₹{total.toFixed(2)}</strong>
                      {" "}using the QR code below.
                    </p>

                    <div className="upi-qr-block">
                      <h4>Scan QR Code to Pay</h4>

                      <div className="upi-qr-frame">
                        <QRCodeSVG
                          value={upiPaymentLink}
                          size={210}
                          level="H"
                          includeMargin={true}
                        />
                      </div>

                      <p className="upi-qr-caption">
                        Scan using Google Pay, PhonePe or Paytm.
                      </p>
                    </div>

                    <div className="upi-id-row">
                      <strong>{upiId}</strong>

                      <button
                        type="button"
                        className="copy-upi-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(upiId);
                          toast.success("UPI ID copied!");
                        }}
                      >
                        Copy UPI ID
                      </button>
                    </div>

                    <p className="checkout-hint">
                      After payment, enter your UPI transaction
                      reference number. Payment requires manual
                      verification.
                    </p>

                    <label htmlFor="upi-reference">
                      UPI Transaction Reference Number
                    </label>

                    <input
                      id="upi-reference"
                      value={upiReference}
                      onChange={(e) => setUpiReference(e.target.value)}
                      placeholder="Enter UTR number"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              className="primary-btn checkout-btn"
              onClick={placeOrder}
              disabled={placing}
            >
              {placing ? "Placing order…" : "Place order"}
            </button>

            <button
              className="clear-btn"
              onClick={() => {
                dispatch(clearCart());
                toast.info("Your cart has been cleared.");
              }}
              disabled={placing}
            >
              Clear entire cart
            </button>
          </aside>
        </div>
      )}

      {/* ORDER SUCCESS POPUP */}
      {showSuccess && (
        <div className="order-success-overlay">
          <div className="order-success-modal">
            <div className="success-check">✓</div>

            <span className="success-label">
              FOOD4U ORDER CONFIRMATION
            </span>

            <h2>Order Placed Successfully!</h2>

            <p>
              Thank you for choosing Food4U.
              Your delicious food is getting ready!
            </p>

            <div className="success-order-id">
              <span>YOUR ORDER ID</span>
              <strong>{successOrderId}</strong>
            </div>

            <button
              className="success-okay-btn"
              onClick={celebrateOrder}
            >
              OKAY 🎉
            </button>

            <Link
              className="success-track-btn"
              to="/track-order"
              onClick={() => setShowSuccess(false)}
            >
              Track Order →
            </Link>
          </div>
        </div>
      )}

      {/* SUCCESS POPUP STYLES */}
      <style>{`
        .order-success-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: rgba(10, 20, 14, 0.72);
          backdrop-filter: blur(7px);
          animation: successFadeIn 0.3s ease;
        }

        .order-success-modal {
          width: 100%;
          max-width: 440px;
          padding: 38px 28px;
          text-align: center;
          background: #fffdf8;
          border-radius: 22px;
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.25);
          animation: successPopIn 0.45s ease;
        }

        .success-check {
          width: 76px;
          height: 76px;
          margin: 0 auto 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 50%;
          background: #e4f3e7;
          color: #267443;
          font-size: 42px;
          font-weight: 800;
        }

        .success-label {
          color: #738475;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .order-success-modal h2 {
          margin: 13px 0;
          color: #34483b;
          font-size: 25px;
        }

        .order-success-modal p {
          color: #777;
          line-height: 1.7;
          font-size: 14px;
        }

        .success-order-id {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin: 22px 0;
          padding: 14px;
          background: #f2f5ef;
          border-radius: 12px;
        }

        .success-order-id span {
          color: #7b897c;
          font-size: 10px;
          letter-spacing: 1.5px;
        }

        .success-order-id strong {
          color: #34483b;
          font-size: 17px;
          overflow-wrap: anywhere;
        }

        .success-okay-btn,
        .success-track-btn {
          width: 100%;
          min-height: 47px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .success-okay-btn {
          border: none;
          background: #34483b;
          color: white;
        }

        .success-okay-btn:hover {
          background: #26392d;
          transform: translateY(-2px);
        }

        .success-track-btn {
          margin-top: 11px;
          border: 1px solid #34483b;
          color: #34483b;
          background: transparent;
        }

        .success-track-btn:hover {
          background: #edf2eb;
        }

        @keyframes successFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes successPopIn {
          from {
            opacity: 0;
            transform: scale(0.85) translateY(15px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
