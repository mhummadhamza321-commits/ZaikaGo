
import React, { useState, useEffect, useMemo, useContext } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import { CartContext } from "../context/CartContext";
import localImages from "../utils/foodImages";
import "./Foods.css";

function Foods() {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [searchParams, setSearchParams] = useSearchParams();

    const category = searchParams.get("category") || "All";
    const { addToCart } = useContext(CartContext);

    const handleCategoryChange = (value) => {
        if (value === "All") {
            setSearchParams({});
        } else {
            setSearchParams({ category: value });
        }
    };

    useEffect(() => {
        const getFoods = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/food"
                );

                const foodsList = response.data?.foods || [];

                const foodsWithImages = foodsList.map((food) => ({
                    ...food,
                    image:
                        localImages[food.name] ||
                        "https://via.placeholder.com/400x300?text=No+Image",
                }));

                setFoods(foodsWithImages);
            } catch (err) {
                console.error("Failed to fetch foods:", err);
                setError(
                    "Unable to load foods. Please check your connection and try again."
                );
            } finally {
                setLoading(false);
            }
        };

        getFoods();
    }, []);

    const categories = useMemo(
        () => [
            "All",
            ...new Set([
                ...foods
                    .map((food) => food.category)
                    .filter(Boolean)
                    .filter(
                        (item) => !["Drinks", "Desserts"].includes(item)
                    ),
                "Drinks & Desserts",
            ]),
        ],
        [foods]
    );

    const filteredFoods = useMemo(() => {
        return foods.filter((food) => {
            const term = search.trim().toLowerCase();

            const matchesSearch =
                !term ||
                food.name?.toLowerCase().includes(term) ||
                food.description?.toLowerCase().includes(term) ||
                food.category?.toLowerCase().includes(term);

            const matchesCategory =
                category === "All" ||
                (category === "Drinks & Desserts"
                    ? ["Drinks", "Desserts"].includes(food.category)
                    : food.category === category);

            return matchesSearch && matchesCategory;
        });
    }, [foods, search, category]);

    return (
        <main className="foods-page">
            <div className="container">
                <header className="foods-header text-center">
                    <span className="foods-tagline">
                        🍔 FRESH, HOT & DELICIOUS
                    </span>

                    <h1>
                        Explore Our <span>Menu</span>
                    </h1>

                    <p>
                        Discover your favourites, explore amazing flavours,
                        and get delicious food delivered straight to your door.
                    </p>
                </header>

                <div className="foods-filters">
                    <div className="row g-3">
                        <div className="col-md-8">
                            <div className="foods-search-wrapper">
                                <span className="foods-search-icon">⌕</span>

                                <input
                                    type="search"
                                    className="form-control foods-search"
                                    placeholder="Search by food name, description or category..."
                                    aria-label="Search foods"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-4">
                            <select
                                className="form-select foods-category-select"
                                aria-label="Filter by category"
                                value={category}
                                onChange={(e) =>
                                    handleCategoryChange(e.target.value)
                                }
                            >
                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {!loading && !error && (
                        <div className="foods-results">
                            <span>
                                Showing <strong>{filteredFoods.length}</strong>{" "}
                                {filteredFoods.length === 1 ? "item" : "items"}
                            </span>

                            {search && (
                                <button
                                    type="button"
                                    className="foods-clear-button"
                                    onClick={() => setSearch("")}
                                >
                                    Clear search ×
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {loading && (
                    <div className="foods-message" role="status">
                        <div className="foods-loader"></div>
                        <p>Preparing our delicious menu...</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="foods-message foods-error" role="alert">
                        <h3>Something went wrong</h3>
                        <p>{error}</p>

                        <button
                            type="button"
                            className="foods-retry-button"
                            onClick={() => window.location.reload()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && filteredFoods.length === 0 && (
                    <div className="foods-message foods-empty">
                        <div className="foods-empty-icon">🍽️</div>
                        <h3>No foods found</h3>
                        <p>
                            Try another search term or select a different
                            category.
                        </p>

                        <button
                            type="button"
                            className="foods-retry-button"
                            onClick={() => {
                                setSearch("");
                                handleCategoryChange("All");
                            }}
                        >
                            View All Foods
                        </button>
                    </div>
                )}

                {!loading && !error && filteredFoods.length > 0 && (
                    <div className="row g-4 foods-grid">
                        {filteredFoods.map((food) => (
                            <div
                                className="col-12 col-sm-6 col-lg-4 col-xl-3"
                                key={food._id}
                            >
                                <article className="food-menu-card">
                                    <Link
                                        to={`/foods/${food._id}`}
                                        className="food-menu-link"
                                        aria-label={`View ${food.name} details`}
                                    >
                                        <div className="food-menu-image">
                                            <img
                                                src={food.image}
                                                alt={food.name}
                                                loading="lazy"
                                            />

                                            <span className="food-menu-category">
                                                {food.category}
                                            </span>
                                        </div>

                                        <div className="food-menu-content">
                                            <h3>{food.name}</h3>

                                            <p>
                                                {food.description ||
                                                    "Freshly prepared with delicious ingredients."}
                                            </p>
                                        </div>
                                    </Link>

                                    <div className="food-menu-bottom">
                                        <div className="food-menu-price">
                                            <span>Price</span>
                                            <strong>
                                                Rs. {food.price}
                                            </strong>
                                        </div>

                                        <button
                                            type="button"
                                            className="food-cart-button"
                                            onClick={() => addToCart(food)}
                                        >
                                            <span>+</span> Add
                                        </button>
                                    </div>
                                </article>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

export default Foods;
