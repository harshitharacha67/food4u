
import React, { useState } from "react";
import "./TrackOrder.css";

const stages = [
  "Order Placed",
  "Order Confirmed",
  "Preparing Your Food",
  "Out for Delivery",
  "Delivered"
];

export default function TrackOrder() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);

  function trackOrder() {
    if (!orderId.trim()) {
      alert("Please enter your Order ID");
      return;
    }

    const savedOrders = JSON.parse(
      localStorage.getItem("food4uOrders") || "[]"
    );

    const found = savedOrders.find(
      item => String(item.id) === orderId.trim()
    );

    setOrder(found || null);

    if (!found) {
      alert("Order not found. Please check your Order ID.");
    }
  }

  return (
    <div className="track-page">
      <h1>Track Your Order</h1>
      <p>Discover the status of your Food4U order.</p>

      <div className="track-search">
        <input
          placeholder="Enter your Order ID"
          value={orderId}
          onChange={e => setOrderId(e.target.value)}
        />

        <button onClick={trackOrder}>
          Track Order
        </button>
      </div>

      {order && (
        <div className="tracking-card">
          <h2>Order #{order.id}</h2>

          {stages.map((stage, index) => (
            <div className="tracking-stage" key={stage}>
              <span className={
                index === 0 ? "stage-dot active" : "stage-dot"
              }>
                {index === 0 ? "✓" : ""}
              </span>

              <div>
                <strong>{stage}</strong>
                {index === 0 && <p>Your order has been placed!</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
