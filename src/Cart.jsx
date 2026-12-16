
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  removeFromCart,
  addToCart,
  decreaseQuantity,
  clearCart
} from "./CartSlice";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import QRCode from "react-qr-code";

export default function Cart() {
  const items = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const [paymentMethod, setPaymentMethod] = useState("");

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Remove item
  const handleRemove = (item) => {
    dispatch(
      removeFromCart({
        id: item.id,
        category: item.category
      })
    );

    toast.error(`${item.name} removed from cart!`);
  };

  // Increase quantity
  const handleIncrement = (item) => {
    dispatch(addToCart(item));
    toast.success(`${item.name} quantity increased!`);
  };

  // Decrease quantity
  const handleDecrement = (item) => {
    dispatch(
      decreaseQuantity({
        id: item.id,
        category: item.category
      })
    );

    if (item.quantity === 1) {
      toast.error(`${item.name} removed from cart!`);
    } else {
      toast.info(`${item.name} quantity decreased!`);
    }
  };

  // Clear cart
  const handleClear = () => {
    if (items.length === 0) return;

    dispatch(clearCart());
    setPaymentMethod("");
    toast.warn("Your cart has been cleared!");
  };

  return (
    <section className="cart-page">

      <ToastContainer
        position="top-right"
        autoClose={2200}
        limit={3}
        theme="colored"
        newestOnTop
      />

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
                    {item.category === "veg"
                      ? "VEGETARIAN"
                      : "NON-VEGETARIAN"}
                  </span>

                  <h3>{item.name}</h3>

                  <p>₹{item.price} each</p>

                  <div className="quantity-control">

                    <button
                      aria-label="Decrease quantity"
                      onClick={() => handleDecrement(item)}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      aria-label="Increase quantity"
                      onClick={() => handleIncrement(item)}
                    >
                      +
                    </button>

                  </div>

                </div>

                <div className="cart-item-end">

                  <strong>
                    ₹{item.price * item.quantity}
                  </strong>

                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(item)}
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
              <span>
                Items (
                {items.reduce((n, i) => n + i.quantity, 0)}
                )
              </span>

              <span>₹{total}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>

              <span className="free-label">
                Calculated at checkout
              </span>
            </div>

            <div className="summary-total">
              <span>Subtotal</span>
              <strong>₹{total}</strong>
            </div>

            {/* PAYMENT METHOD */}

            <div className="payment-section">

              <h3>Select Payment Method</h3>

              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="">Choose Payment Method</option>
                <option value="upi">UPI Payment</option>
                <option value="cod">Cash on Delivery</option>
              </select>

              {paymentMethod === "upi" && (
                <div className="upi-payment">

                  <h3>The Total Amount ₹{total.toFixed(2)}</h3>

                  <h4>
                    Scan UPI QR to Pay ₹{total.toFixed(2)}
                  </h4>

                  <div className="qr-container">
                    <QRCode
                      value={`upi://pay?pa=rishitach12@oksbi&pn=Food4U&am=${total.toFixed(2)}&cu=INR`}
                      size={180}
                    />
                  </div>

                  <p>UPI ID: rishitach12@oksbi</p>

                </div>
              )}

              {paymentMethod === "cod" && (
                <p>Cash on Delivery selected.</p>
              )}

            </div>

            <button
              className="primary-btn checkout-btn"
              onClick={() => {
                if (!paymentMethod) {
                  toast.info("Please select a payment method!");
                  return;
                }

                toast.info(
                  "Payment confirmation is not connected yet."
                );
              }}
            >
              Continue to checkout
            </button>

            <button
              className="clear-btn"
              onClick={handleClear}
            >
              Clear entire cart
            </button>

          </aside>

        </div>

      )}

    </section>
  );
}

