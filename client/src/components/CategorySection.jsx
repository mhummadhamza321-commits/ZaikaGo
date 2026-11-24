import { Link } from "react-router-dom";

import fastFoodImg from "../assets/fast-food.jpg";
import pakistaniImg from "../assets/pakistani.jpg";
import italianImg from "../assets/italian.jpg";
import drinksImg from "../assets/drinks.jpg";
function CategorySection() {
    const categories = [
        {
            name: "Fast Food",
            value: "Fast Food",
            image: fastFoodImg,
            alt: "Fast Food",
        },
        {
            name: "Pakistani Food",
            value: "Pakistani",
            image: pakistaniImg,
            alt: "Pakistani Cuisine",
        },
        {
            name: "Italian Food",
            value: "Italian",
            image: italianImg,
            alt: "Italian Food",
        },
        {
            name: "Drinks & Desserts",
            value: "Drinks & Desserts",
            image: drinksImg,
            alt: "Drinks and Desserts",
        },
    ];

    return (
        <section className="category-section">
            <div className="container">
                <h2 className="section-title">
                    Explore Categories
                </h2>

                <p className="section-subtitle">
                    Choose from our delicious selection
                </p>

                <div className="row g-4">
                    {categories.map((category) => (
                        <div className="col-md-3" key={category.name}>
                            <Link
                                to={`/foods?category=${encodeURIComponent(category.value)}`}
                                className="category-link"
                            >
                                <div className="category-card">
                                    <img
                                        src={category.image}
                                        alt={category.alt}
                                        className="category-img"
                                    />
                                    <h3>{category.name}</h3>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default CategorySection;
