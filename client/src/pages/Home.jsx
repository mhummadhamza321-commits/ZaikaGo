import { Link } from "react-router-dom";
import "./Home.css";
import heroFood from "../assets/hero-food.jpg";
import CategorySection from "../components/CategorySection";
import PopularFoods from "../components/PopularFoods";
import CTA from "../components/CTA";

function Home() {
    return (
        <div className="home-page">
            <section className="hero-section">
                <div className="hero-content">
                    <span className="hero-eyebrow">
                        Affordable and delicious food
                    </span>

                    <h1 className="hero-title">
                        Hot, fresh food
                        <br />
                        made for <span>every craving.</span>
                    </h1>

                    <p className="hero-text">
                        Enjoy delicious Pakistani meals, juicy burgers,
                        Italian favorites and much more. Fresh ingredients,
                        amazing flavors, delivered right to your door.
                    </p>

                    <div className="hero-actions">
                        <Link to="/foods" className="hero-button">
                            Order Now <span>🍔</span>
                        </Link>

                        <Link to="/foods" className="hero-menu-button">
                            Explore Menu <span>☰</span>
                        </Link>
                    </div>

                    <div className="hero-delivery">
                        <span className="delivery-icon">🛵</span>
                        <div>
                            <strong>Fast Food Delivery</strong>
                            <p>Fresh meals delivered to your doorstep.</p>
                        </div>
                    </div>
                </div>

                <div className="hero-image">
                    <img
                        src={heroFood}
                        alt="Delicious ZaikaGo food selection"
                    />
                </div>
            </section>

            <CategorySection />
            <PopularFoods />
            <CTA />
        </div>
    );
}

export default Home;
