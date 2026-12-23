
import React from "react";
import "./OrderSuccess.css";

export default function OrderSuccess({ orderId, onClose }) {
  return (
    <div className="success-overlay">
      <div className="success-modal">
        <div className="success-icon">✓</div>

        <h2>Order Placed Successfully!</h2>

        <p>
          Thank you for ordering with Food4U.
          Your delicious food is on its way!
        </p>

        <div className="success-order-id">
          Order ID: {orderId}
        </div>

        <button onClick={onClose}>
          OKAY
        </button>
      </div>
    </div>
  );
}
