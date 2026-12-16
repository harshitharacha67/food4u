
import React from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "./CartSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./drinks.css";

const drinks = [
  {
    id: 201,
    name: "Fresh Orange Juice",
    price: 99,
    image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600",
    description: "Freshly squeezed orange juice."
  },
  {
    id: 202,
    name: "Strawberry Milkshake",
    price: 149,
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
    description: "Creamy strawberry milkshake."
  },
  {
    id: 203,
    name: "Cold Coffee",
    price: 129,
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
    description: "Chilled coffee with rich flavor."
  },
  {
    id: 204,
    name: "Mango Smoothie",
    price: 139,
    image: "https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=600",
    description: "Refreshing mango fruit smoothie."
  },
  {
    id: 205,
    name: "Watermelon Juice",
    price: 89,
    image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=600",
    description: "Refreshing watermelon juice."
  },
  {
    id: 206,
    name: "Lemon Mint Cooler",
    price: 79,
    image: "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=600",
    description: "Cool lemon drink with fresh mint."
  },
  {
    id: 207,
    name: "Blueberry Smoothie",
    price: 159,
    image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600",
    description: "A delicious blueberry smoothie."
  },
  {
    id: 208,
    name: "Iced Tea",
    price: 99,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600",
    description: "Chilled tea with a refreshing taste."
  }
];

export default function Drinks() {
  const dispatch = useDispatch();

  const handleAdd = (item) => {
    dispatch(addToCart({
      ...item,
      category: "drinks"
    }));

    toast.success(`${item.name} added to cart!`);
  };

  return (
    <section className="drinks-page">

      <ToastContainer position="top-right" autoClose={2200} />

      <div className="drinks-heading">
        <span>REFRESH YOURSELF</span>
        <h1>Drinks & Beverages</h1>
        <p>Fresh sips for every mood.</p>
      </div>

      <div className="drinks-grid">

        {drinks.map((item) => (
          <article className="drink-card" key={item.id}>

            <div className="drink-image">
              <img src={item.image} alt={item.name} />
            </div>

            <div className="drink-info">
              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <div className="drink-bottom">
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
