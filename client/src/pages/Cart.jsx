
import { Link } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import "./Cart.css";

function Cart() {
    const {
        cartItems,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
    } = useContext(CartContext);

    const totalItems = cartItems.reduce(
        (total, food) => total + Number(food.quantity || 0),
        0
    );

    const cartTotal = cartItems.reduce(
        (total, food) =>
            total + Number(food.price) * Number(food.quantity),
        0
    );

    const formatPrice = (price) =>
        Number(price).toLocaleString("en-PK");

    return (
        <main className="cart-section">
            <div className="container">

                <header className="cart-header">
                    <span className="cart-tagline">
                        🛒 YOUR SELECTION
                    </span>

                    <h1 className="cart-title">
                        Your <span>Cart</span>
                    </h1>

                    {cartItems.length > 0 && (
                        <span className="cart-count">
                            {totalItems} {totalItems === 1 ? "Item" : "Items"}
                        </span>
                    )}
                </header>

                {cartItems.length === 0 ? (
                    <div className="empty-cart">
                        <div className="empty-cart-icon">🛒</div>

                        <h2>Your Cart is Empty</h2>

                        <p>
                            You haven't added anything to your cart yet.
                            Explore our delicious menu and find something
                            you'll love!
                        </p>

                        <Link
                            to="/foods"
                            className="continue-shopping-button"
                        >
                            Explore Foods 🍔
                        </Link>
                    </div>
                ) : (
                    <div className="row g-4">

                        {/* Cart Items */}
                        <div className="col-lg-8">
                            <div className="cart-items-heading">
                                <h2>Your Items</h2>
                                <span>{totalItems} items selected</span>
                            </div>

                            {cartItems.map((food) => (
                                <article
                                    className="cart-item"
                                    key={food.cartId}
                                >
                                    <Link
                                        to={`/foods/${food._id}`}
                                        className="cart-item-image"
                                    >
                                        <img
                                            src={food.image}
                                            alt={food.name}
                                        />
                                    </Link>

                                    <div className="cart-item-info">
                                        <Link
                                            to={`/foods/${food._id}`}
                                            className="cart-item-name"
                                        >
                                            <h3>{food.name}</h3>
                                        </Link>

                                        <p>
                                            Rs. {formatPrice(food.price)} each
                                        </p>

                                        <div className="cart-quantity-controls">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    decreaseQuantity(food.cartId)
                                                }
                                                disabled={food.quantity <= 1}
                                                aria-label={`Decrease ${food.name} quantity`}
                                            >
                                                −
                                            </button>

                                            <span aria-live="polite">
                                                {food.quantity}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    increaseQuantity(food.cartId)
                                                }
                                                aria-label={`Increase ${food.name} quantity`}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="cart-item-right">
                                        <strong>
                                            Rs.{" "}
                                            {formatPrice(
                                                Number(food.price) *
                                                Number(food.quantity)
                                            )}
                                        </strong>

                                        <button
                                            type="button"
                                            className="remove-button"
                                            onClick={() =>
                                                removeFromCart(food.cartId)
                                            }
                                        >
                                            <span>×</span> Remove
                                        </button>
                                    </div>
                                </article>
                            ))}

                            <Link
                                to="/foods"
                                className="continue-shopping-link"
                            >
                                ← Continue Shopping
                            </Link>
                        </div>

                        {/* Cart Summary */}
                        <div className="col-lg-4">
                            <aside className="cart-summary">
                                <h2>Order Summary</h2>

                                <div className="summary-row">
                                    <span>Items ({totalItems})</span>
                                    <strong>
                                        Rs. {formatPrice(cartTotal)}
                                    </strong>
                                </div>

                                <div className="summary-row">
                                    <span>Delivery Fee</span>
                                    <strong className="free-delivery">
                                        Free
                                    </strong>
                                </div>

                                <div className="summary-divider"></div>

                                <div className="summary-total">
                                    <span>Total</span>
                                    <strong>
                                        Rs. {formatPrice(cartTotal)}
                                    </strong>
                                </div>

                                <Link
                                    to="/checkout"
                                    className="checkout-button"
                                >
                                    Proceed to Checkout
                                    <span> →</span>
                                </Link>

                                <div className="cart-summary-note">
                                    <span>🔒</span>
                                    <p>
                                        Your order details will be confirmed
                                        at checkout.
                                    </p>
                                </div>
                            </aside>
                        </div>

                    </div>
                )}
            </div>
        </main>
    );
}

export default Cart;
