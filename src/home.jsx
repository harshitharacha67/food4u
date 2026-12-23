import React from "react";
import { Link } from "react-router-dom";

const featuredDishes = [
  {
    name: "Masala Dosa",
    category: "VEGETARIAN FAVOURITE",
    description: "Crisp golden dosa with a warmly spiced potato filling.",
    price: "₹129",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Masala_dosa_01.jpg?width=1000",
    alt: "Masala dosa served with chutney and sambar",
    link: "/veg",
  },
  {
    name: "Hyderabadi Chicken Biryani",
    category: "NON-VEG CLASSIC",
    description: "Fragrant dum biryani layered with aromatic spices.",
    price: "₹289",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Chicken_Hyderabadi_Biryani.JPG?width=1000",
    alt: "Hyderabadi chicken biryani",
    link: "/nonveg",
  },
];

function handleImageFallback(event) {
  event.currentTarget.style.display = "none";
  event.currentTarget.parentElement.classList.add("image-unavailable");
}

export default function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow">A FRESH TAKE ON FOOD</span>
          <h1>Good food.<br /><em>Beautiful moments.</em></h1>
          <p>Discover dishes worth slowing down for. Your next favourite bite is just around the corner.</p>
          <div className="hero-actions">
            <Link className="primary-btn" to="/veg">Explore the menu <span>↗</span></Link>
            <Link className="text-link" to="/aboutus">Our story</Link>
          </div>
          <div className="hero-note"><span>✦</span> Thoughtfully picked. Happily delivered.</div>
        </div>
        <div className="hero-photo">
          <img src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1200" alt="A table filled with fresh food" onError={handleImageFallback} />
          <div className="photo-caption"><span>THE FOOD4U TABLE</span><strong>Made for sharing.</strong></div>
        </div>
      </section>

      <section className="home-intro">
        <span className="eyebrow">WELCOME TO FOOD4U</span>
        <h2>Every craving has<br />a place at our table.</h2>
        <p>From fresh vegetarian plates to rich, comforting classics, explore a thoughtfully curated menu made to bring a little joy to your day.</p>
      </section>

      <section className="home-categories">
        <Link to="/veg" className="category-tile">
          <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800" alt="Fresh vegetarian salad" onError={handleImageFallback} />
          <div><span>01 / THE GREEN EDIT</span><h3>Fresh &amp; vibrant</h3><b>Explore vegetarian ↗</b></div>
        </Link>
        <Link to="/nonveg" className="category-tile nonveg-category-tile">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Chicken_Hyderabadi_Biryani.JPG?width=1200" alt="Hyderabadi chicken biryani" onError={handleImageFallback} />
          <div><span>02 / THE CLASSICS</span><h3>Rich &amp; hearty</h3><b>Explore non-veg ↗</b></div>
        </Link>
      </section>

      <section className="home-featured">
        <div className="featured-heading">
          <span className="eyebrow">A TASTE OF FOOD4U</span>
          <h2>Some favourites, just for you.</h2>
          <p>From a South Indian classic to a Hyderabad favourite.</p>
        </div>
        <div className="featured-dishes">
          {featuredDishes.map((dish) => (
            <article className="featured-dish-card" key={dish.name}>
              <Link to={dish.link} className="featured-dish-image">
                <img src={dish.image} alt={dish.alt} loading="lazy" onError={handleImageFallback} />
                <span className="featured-image-label">{dish.category}</span>
              </Link>
              <div className="featured-dish-info">
                <div><h3>{dish.name}</h3><p>{dish.description}</p></div>
                <div className="featured-dish-bottom"><strong>{dish.price}</strong><Link to={dish.link}>View menu ↗</Link></div>
              </div>
            </article>
          ))}
        </div>
        <p className="image-credits">
          Image credits: <a href="https://commons.wikimedia.org/wiki/File:Masala_dosa_01.jpg" target="_blank" rel="noreferrer">Masala dosa — Marajozkee</a> and <a href="https://commons.wikimedia.org/wiki/File:Chicken_Hyderabadi_Biryani.JPG" target="_blank" rel="noreferrer">Hyderabadi biryani — Dheerajk88</a>. Both images are shared under CC BY-SA 4.0.
        </p>
      </section>

      <section className="home-quote">
        <span>“</span><h2>Life is too short for<br /><em>ordinary meals.</em></h2>
        <Link className="text-link" to="/aboutus">Get to know us ↗</Link>
      </section>
    </div>
  );
}
