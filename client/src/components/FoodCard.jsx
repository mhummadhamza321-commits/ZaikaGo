import { Link } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";

function FoodCard({ food }) {

    const { addToCart } = useContext(CartContext);

    return (
        <div className="food-card">

            <Link
                to={`/foods/${food._id}`}
                className="food-card-link"
            >

                <div className="food-image">
                    <img
                        src={food.image}
                        alt={food.name}
                    />
                </div>

                <div className="food-content">

                    <h3>{food.name}</h3>

                    <p>
                        {food.description}
                    </p>

                </div>

            </Link>

            <div className="food-bottom">

                <span className="food-price">
                    Rs. {food.price}
                </span>

                <button
                    className="food-button"
                    onClick={() => addToCart(food)}
                >
                    Add to Cart
                </button>

            </div>

        </div>
    );
}

export default FoodCard;