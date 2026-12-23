
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearCart,
  decreaseQuantity,
  addToCart,
  removeFromCart
} from './CartSlice.js';
import { apiRequest } from './api.js';
import { toast } from 'react-toastify';
import './cart.css';

export default function Cart({ user }) {
  const items = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiReference, setUpiReference] = useState('');

  const upiId = 'rishitach12@oksbi';

  const total = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const count = items.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const upiPaymentLink =
    `upi://pay?pa=${encodeURIComponent(upiId)}` +
    `&pn=Food4U&am=${total.toFixed(2)}&cu=INR` +
    `&tn=Food4U%20order`;

  function remove(item) {
    dispatch(removeFromCart({
      id: item.id,
      category: item.category
    }));
    toast.info(`${item.name} removed from cart.`);
  }

  async function placeOrder() {
    if (!user) {
      toast.info('Please log in before placing your order.');
      return;
    }

    if (!phone.trim() || !address.trim()) {
      toast.info('Please enter your phone number and address.');
      return;
    }

    if (paymentMethod === 'upi' && !upiReference.trim()) {
      toast.info('Please enter your UPI transaction reference number.');
      return;
    }

    setPlacing(true);

    try {
      const result = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items,
          phone,
          address,
          paymentMethod,
          upiReference: upiReference.trim()
        })
      });

      dispatch(clearCart());
      setPhone('');
      setAddress('');
      setUpiReference('');

      toast.success(
        `${result.message} Order ID: ${result.order.id}`
      );
    } catch (error) {
      toast.error(error.message);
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
                    <button onClick={() =>
                      dispatch(decreaseQuantity({
                        id: item.id,
                        category: item.category
                      }))
                    }>−</button>

                    <span>{item.quantity}</span>

                    <button onClick={() =>
                      dispatch(addToCart(item))
                    }>+</button>
                  </div>
                </div>

                <div className="cart-item-end">
                  <strong>
                    ₹{item.price * item.quantity}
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
              <span>₹{total.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <span className="free-label">Free</span>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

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

              <div className="payment-choice">

                <h3>Payment method</h3>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  Cash on Delivery
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                  />
                  Pay using UPI
                </label>

                {paymentMethod === 'upi' && (

                  <div className="upi-details">

                    <p>
                      Pay <strong>₹{total.toFixed(2)}</strong>
                      {' '}using the QR code below.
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
                          toast.success('UPI ID copied!');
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
                      onChange={(e) =>
                        setUpiReference(e.target.value)
                      }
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
              {placing ? 'Placing order…' : 'Place order'}
            </button>

            <button
              className="clear-btn"
              onClick={() => {
                dispatch(clearCart());
                toast.info('Your cart has been cleared.');
              }}
            >
              Clear entire cart
            </button>

          </aside>
        </div>
      )}

    </section>
  );
}
