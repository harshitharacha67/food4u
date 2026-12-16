
import React from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "./CartSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./desserts.css";

const desserts = [
  {
    id: 101,
    name: "Chocolate Brownie",
    price: 149,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600",
    description: "Rich chocolate brownie with a fudgy center."
  },
  {
    id: 102,
    name: "Strawberry Cheesecake",
    price: 199,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600",
    description: "Creamy cheesecake topped with strawberries."
  },
  {
    id: 103,
    name: "Chocolate Ice Cream",
    price: 99,
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
    description: "Smooth and delicious chocolate ice cream."
  },
  {
    id: 104,
    name: "Blueberry Muffin",
    price: 119,
    image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600",
    description: "Soft muffin loaded with blueberries."
  },
  {
    id: 105,
    name: "Red Velvet Cake",
    price: 179,
    image: "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=600",
    description: "Classic red velvet cake with cream frosting."
  },
  {
    id: 106,
    name: "Donuts",
    price: 89,
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600",
    description: "Fresh soft donuts with delicious toppings."
  },
  {
    id: 107,
    name: "Waffles",
    price: 159,
    image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=600",
    description: "Crispy waffles with sweet toppings."
  },
  {
    id: 108,
    name: "Macarons",
    price: 129,
    image: "https://images.unsplash.com/photo-1569864358642-9d1684040f43?w=600",
    description: "Colorful French almond cookies."
  }
];

export default function Desserts() {
  const dispatch = useDispatch();

  const handleAdd = (item) => {
    dispatch(addToCart({
      ...item,
      category: "desserts"
    }));

    toast.success(`${item.name} added to cart!`);
  };

  return (
    <section className="desserts-page">

      <ToastContainer position="top-right" autoClose={2200} />

      <div className="desserts-heading">
        <span>SWEET CRAVINGS</span>
        <h1>Heavenly Desserts</h1>
        <p>Make every moment a little sweeter.</p>
      </div>

      <div className="desserts-grid">

        {desserts.map((item) => (
          <article className="dessert-card" key={item.id}>

            <div className="dessert-image">
              <img src={item.image} alt={item.name} />
            </div>

            <div className="dessert-info">
              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <div className="dessert-bottom">
                <strong>₹{item.price}</strong>

                <button onClick={() => handleAdd(item)}>
                  Add to Cart +
                </button>
              </div>
            </div>

          </article>
        ))}

      </div>
    </section>
  );
}
