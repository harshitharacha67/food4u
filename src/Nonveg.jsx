import React from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "./CartSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const dishes = [
 {id:101,name:"Hyderabadi Chicken Biryani",price:289,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Chicken_Hyderabadi_Biryani.JPG?width=900",description:"Aromatic basmati rice and tender chicken",quantity:"Serves 1"},
 {id:102,name:"Butter Chicken",price:279,image:"https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=700",description:"Creamy tomato gravy with gentle spices",quantity:"Serves 1"},
 {id:103,name:"Grilled Chicken",price:319,image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=700",description:"Juicy grilled chicken with herbs",quantity:"Serves 1"},
 {id:104,name:"Fish Curry",price:259,image:"https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=700",description:"Coastal-style curry with fragrant spices",quantity:"Serves 1"},
 {id:105,name:"Chicken Tikka",price:249,image:"https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=700",description:"Smoky, tender tandoor-style bites",quantity:"6 pieces"},
 {id:106,name:"Prawn Masala",price:329,image:"https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=700",description:"Prawns tossed in a rich masala",quantity:"Serves 1"}
];
export default function NonVeg() {
 const dispatch=useDispatch();
 return <section className="menu-page"><ToastContainer position="top-right" autoClose={2200}/><div className="menu-banner nonveg-banner"><div><span className="eyebrow">RICH & SATISFYING</span><h1>For the hearty appetite.</h1><p>Bold flavours and comforting classics for your next meal.</p></div><span className="banner-art">♨</span></div>
 <div className="menu-heading"><div><span className="eyebrow">THE NON-VEG EDIT</span><h2>Something delicious awaits</h2></div><span>{dishes.length} dishes</span></div>
 <div className="food-grid">{dishes.map(item=><article className="food-card" key={item.id}><div className="food-image"><img src={item.image} alt={item.name}/><span className="nonveg-dot">● NON-VEG</span></div><div className="food-info"><div className="food-meta">{item.quantity}<span>✦ Popular</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="food-bottom"><strong>₹{item.price}</strong><button onClick={()=>{dispatch(addToCart({...item,category:"nonveg"}));toast.success(`${item.name} added to cart`);}}>Add to cart <span>+</span></button></div></div></article>)}</div></section>;
}
