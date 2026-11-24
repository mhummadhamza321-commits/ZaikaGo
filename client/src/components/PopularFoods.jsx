
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import FoodCard from "./FoodCard";
import localImages from "../utils/foodImages";

const popularFoodNames = [
    "Zinger Burger",
    "Chicken Biryani",
    "Chicken Supreme Pizza",
    "Chicken Karahi",
    "Chicken Alfredo Pasta",
    "Chicken Shawarma",
    "Mango Shake",
    "Chocolate Cake",
];

function PopularFoods() {
    const [foods, setFoods] = useState([]);

    useEffect(() => {
        const getFoods = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/food"
                );

                const allFoods = response.data.foods.map((food) => ({
                    ...food,
                    image: localImages[food.name] || food.image,
                }));

                const selectedFoods = popularFoodNames
                    .map((name) =>
                        allFoods.find((food) => food.name === name)
                    )
                    .filter(Boolean);

                setFoods(selectedFoods);
            } catch (error) {
                console.error("Failed to fetch popular foods:", error);
            }
        };

        getFoods();
    }, []);

    return (
        <section className="popular-foods-section">
            <div className="container">

                <h2 className="section-title">
                    Popular Foods
                </h2>

                <p className="section-subtitle">
                    Discover what our customers love the most
                </p>

                <div className="row g-4">
                    {foods.map((food) => (
                        <div
                            className="col-12 col-sm-6 col-lg-3"
                            key={food._id}
                        >
                            <FoodCard food={food} />
                        </div>
                    ))}
                </div>

                <div className="text-center mt-5">
                    <Link to="/foods" className="btn btn-dark">
                        View All Foods
                    </Link>
                </div>

            </div>
        </section>
    );
}

export default PopularFoods;
