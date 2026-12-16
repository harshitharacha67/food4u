import React from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "./CartSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const vegetables = [
  {id:1,name:"Garden Fresh Salad",price:149,image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700",description:"Crisp greens, seasonal vegetables",quantity:"Serves 1"},
  {id:2,name:"Paneer Tikka",price:229,image:"https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=700",description:"Smoky, spiced cottage cheese",quantity:"6 pieces"},
  {id:3,name:"Veggie Pizza",price:249,image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700",description:"Garden vegetables and melted cheese",quantity:"Medium"},
  {id:4,name:"Creamy Pasta",price:219,image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700",description:"Silky sauce with fresh herbs",quantity:"Serves 1"},
  {id:5,name:"Masala Dosa",price:129,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Masala_dosa_01.jpg?width=900",description:"Golden dosa with potato masala",quantity:"2 pieces"},
  {id:6,name:"Veg Biryani",price:199,image:"https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=700",description:"Fragrant rice with warming spices",quantity:"Serves 1"},
  {id:7,name:"Mushroom Rice Bowl",price:189,image:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700",description:"Savoury mushrooms and seasoned rice",quantity:"Serves 1"},
  {id:8,name:"Chocolate Dessert",price:139,image:"https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=700",description:"A rich little finish to your meal",quantity:"1 portion"}
];
export default function Veg() {
  const dispatch = useDispatch();
  return <section className="menu-page"><ToastContainer position="top-right" autoClose={2200}/><div className="menu-banner veg-banner"><div><span className="eyebrow">FRESH & FLAVOURFUL</span><h1>A little more green.</h1><p>Wholesome favourites, made for every kind of craving.</p></div><span className="banner-art">✿</span></div>
    <div className="menu-heading"><div><span className="eyebrow">THE VEGETARIAN EDIT</span><h2>Fresh picks, lovely bites</h2></div><span> {vegetables.length} dishes</span></div>
    <div className="food-grid">{vegetables.map(item => <article className="food-card" key={item.id}><div className="food-image"><img src={item.image} alt={item.name}/><span className="veg-dot">● VEG</span></div><div className="food-info"><div className="food-meta">{item.quantity}<span>✦ Popular</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="food-bottom"><strong>₹{item.price}</strong><button onClick={() => {dispatch(addToCart({...item,category:"veg"}));toast.success(`${item.name} added to cart`);}}>Add to cart <span>+</span></button></div></div></article>)}</div>
  </section>;
}
