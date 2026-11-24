
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import "./FoodDetails.css";
import localImages from "../utils/foodImages";

function FoodDetails() {
    const { id } = useParams();

    const [food, setFood] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addedMessage, setAddedMessage] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [relatedFoods, setRelatedFoods] = useState([]);

    const { addToCart } = useContext(CartContext);

    useEffect(() => {
        let isMounted = true;

        const getFood = async () => {
            try {
                setLoading(true);
                setError("");
                setFood(null);
                setRelatedFoods([]);
                setQuantity(1);
                setAddedMessage("");

                const response = await axios.get(
                    `http://localhost:5000/api/food/${id}`
                );

                const foodData = response.data.food;

                if (!foodData) {
                    throw new Error("Food not found");
                }

                const foodWithImage = {
                    ...foodData,
                    image:
                        localImages[foodData.name] ||
                        foodData.image ||
                        "https://via.placeholder.com/600x450?text=No+Image",
                };

                if (isMounted) {
                    setFood(foodWithImage);
                }

                // Related foods are optional.
                // Their failure should not prevent the main product from loading.
                try {
                    const foodsResponse = await axios.get(
                        "http://localhost:5000/api/food"
                    );

                    const allFoods = foodsResponse.data.foods || [];

                    const related = allFoods
                        .filter(
                            (item) =>
                                item._id !== foodData._id &&
                                item.category === foodData.category
                        )
                        .map((item) => ({
                            ...item,
                            image:
                                localImages[item.name] ||
                                item.image ||
                                "https://via.placeholder.com/400x300?text=No+Image",
                        }))
                        .slice(0, 4);

                    if (isMounted) {
                        setRelatedFoods(related);
                    }
                } catch (relatedError) {
                    console.error(
                        "Failed to fetch related foods:",
                        relatedError
                    );
                }
            } catch (err) {
                console.error("Failed to fetch food details:", err);

                if (isMounted) {
                    setError("Unable to load food details. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        getFood();

        return () => {
            isMounted = false;
        };
    }, [id]);

    const handleAddToCart = () => {
        if (!food || !food.available) return;

        addToCart(food, quantity);

        setAddedMessage(
            `${quantity} x ${food.name} added to cart!`
        );

        setTimeout(() => {
            setAddedMessage("");
        }, 2500);
    };

    const formatPrice = (price) =>
        Number(price).toLocaleString("en-PK");

    if (loading) {
        return (
            <main className="food-details-page">
                <div className="food-details-state" role="status">
                    <div className="food-details-loader"></div>
                    <h3>Preparing your food details...</h3>
                    <p>Please wait a moment.</p>
                </div>
            </main>
        );
    }

    if (error || !food) {
        return (
            <main className="food-details-page">
                <div className="food-details-state">
                    <div className="food-details-state-icon">🍽️</div>
                    <h3>{error || "Food not found."}</h3>
                    <p>
                        This item may no longer be available in our menu.
                    </p>
                    <Link to="/foods" className="food-details-back-button">
                        ← Back to Foods
                    </Link>
                </div>
            </main>
        );
    }

    const isAvailable = food.available === true;

    return (
        <main className="food-details-page">
            <div className="container">

                <Link to="/foods" className="food-details-back-link">
                    <span>←</span> Back to Menu
                </Link>

                <section className="food-product-section">
                    <div className="row align-items-center g-5">

                        {/* Product Image */}
                        <div className="col-lg-6">
                            <div className="food-details-image">
                                <img
                                    src={food.image}
                                    alt={food.name}
                                />

                                <span className="food-details-category">
                                    {food.category}
                                </span>
                            </div>
                        </div>

                        {/* Product Information */}
                        <div className="col-lg-6">
                            <div className="food-details-content">

                                <div
                                    className={`food-availability ${isAvailable
                                        ? "available"
                                        : "unavailable"
                                        }`}
                                >
                                    <span className="availability-dot"></span>
                                    {isAvailable
                                        ? "Available to Order"
                                        : "Currently Unavailable"}
                                </div>

                                <span className="food-details-eyebrow">
                                    ZAIKAGO SPECIAL
                                </span>

                                <h1>{food.name}</h1>

                                <p className="food-details-description">
                                    {food.description ||
                                        "Freshly prepared with delicious ingredients for an unforgettable experience."}
                                </p>

                                <div className="food-price-details">
                                    <div className="food-unit-price">
                                        <span>Price per item</span>
                                        <strong>
                                            Rs. {formatPrice(food.price)}
                                        </strong>
                                    </div>

                                    <div className="food-total-price">
                                        <span>Total Price</span>
                                        <strong>
                                            Rs.{" "}
                                            {formatPrice(
                                                Number(food.price) * quantity
                                            )}
                                        </strong>
                                    </div>
                                </div>

                                {/* Quantity Selector */}
                                <div className="quantity-selector">
                                    <span className="quantity-label">
                                        Select Quantity
                                    </span>

                                    <div className="quantity-controls">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuantity((prev) =>
                                                    Math.max(1, prev - 1)
                                                )
                                            }
                                            disabled={quantity === 1}
                                            aria-label="Decrease quantity"
                                        >
                                            −
                                        </button>

                                        <span aria-live="polite">
                                            {quantity}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuantity((prev) =>
                                                    Math.min(99, prev + 1)
                                                )
                                            }
                                            disabled={quantity >= 99}
                                            aria-label="Increase quantity"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="food-details-cart-button"
                                    onClick={handleAddToCart}
                                    disabled={!isAvailable}
                                >
                                    {isAvailable
                                        ? "Add to Cart  🛒"
                                        : "Currently Unavailable"}
                                </button>

                                {addedMessage && (
                                    <p
                                        className="food-added-message"
                                        role="status"
                                        aria-live="polite"
                                    >
                                        ✓ {addedMessage}
                                    </p>
                                )}

                                <div className="food-details-benefits">
                                    <div>
                                        <span>🛵</span>
                                        <p>Fresh Food Delivery</p>
                                    </div>

                                    <div>
                                        <span>🍴</span>
                                        <p>Quality Ingredients</p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </section>

                {/* Related Foods */}
                {relatedFoods.length > 0 && (
                    <section className="related-foods-section">
                        <div className="related-foods-heading">
                            <span>MORE TO EXPLORE</span>
                            <h2>
                                You May Also <span>Like</span>
                            </h2>
                            <p>
                                Discover more delicious options from{" "}
                                {food.category}.
                            </p>
                        </div>

                        <div className="row g-4">
                            {relatedFoods.map((item) => (
                                <div
                                    className="col-12 col-sm-6 col-lg-3"
                                    key={item._id}
                                >
                                    <article className="related-food-card">
                                        <Link
                                            to={`/foods/${item._id}`}
                                            className="related-food-image"
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                loading="lazy"
                                            />
                                        </Link>

                                        <div className="related-food-content">
                                            <h3>{item.name}</h3>

                                            <strong>
                                                Rs. {formatPrice(item.price)}
                                            </strong>

                                            <Link
                                                to={`/foods/${item._id}`}
                                                className="related-food-button"
                                            >
                                                View Details →
                                            </Link>
                                        </div>
                                    </article>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

            </div>
        </main>
    );
}

export default FoodDetails;
