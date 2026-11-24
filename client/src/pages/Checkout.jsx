
import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { CartContext } from "../context/CartContext";
import "./Checkout.css";

function Checkout() {
    const { cartItems, fetchCart } = useContext(CartContext);

    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        address: "",
        paymentMethod: "Cash on Delivery"
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const cartTotal = cartItems.reduce(
        (total, food) =>
            total + Number(food.price) * Number(food.quantity),
        0
    );

    const totalItems = cartItems.reduce(
        (total, food) => total + Number(food.quantity),
        0
    );

    const formatPrice = (price) =>
        Number(price).toLocaleString("en-PK");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handlePlaceOrder = async () => {
        setErrorMessage("");
        setSuccessMessage("");

        if (cartItems.length === 0) {
            setErrorMessage("Your cart is empty. Please add food before checkout.");
            return;
        }

        const { fullName, phone, address } = formData;

        if (!fullName.trim() || !phone.trim() || !address.trim()) {
            setErrorMessage("Please fill in all delivery details.");
            return;
        }

        if (fullName.trim().length < 3) {
            setErrorMessage("Full name must contain at least 3 characters.");
            return;
        }

        const phoneRegex = /^03[0-9]{9}$/;

        if (!phoneRegex.test(phone.trim())) {
            setErrorMessage(
                "Please enter a valid Pakistani phone number (03XXXXXXXXX)."
            );
            return;
        }

        if (address.trim().length < 10) {
            setErrorMessage("Please enter a complete delivery address.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setErrorMessage("Please login before placing your order.");
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await axios.post(
                "http://localhost:5000/api/order",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccessMessage(
                response.data?.message || "Your order has been placed successfully!"
            );

            setFormData({
                fullName: "",
                phone: "",
                address: "",
                paymentMethod: "Cash on Delivery"
            });

            // Refresh cart after successful order.
            // A refresh failure should not turn a successful order into an error.
            try {
                await fetchCart();
            } catch (refreshError) {
                console.error("Cart refresh failed:", refreshError);
            }

        } catch (error) {
            setErrorMessage(
                error.response?.data?.message || "Unable to place order. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="checkout-section">
            <div className="container">

                <div className="checkout-heading">
                    <span className="checkout-eyebrow">ALMOST THERE</span>

                    <h1 className="checkout-title">
                        Complete Your <span>Order</span>
                    </h1>

                    <p>
                        Just a few details and your delicious food will be on its way.
                    </p>
                </div>

                <div className="row checkout-layout">

                    {/* Delivery Information */}
                    <div className="col-lg-7">
                        <div className="checkout-card">

                            <div className="checkout-card-heading">
                                <div className="checkout-heading-icon">📍</div>

                                <div>
                                    <h2>Delivery Information</h2>
                                    <p>Where should we deliver your order?</p>
                                </div>
                            </div>

                            <div className="checkout-form">

                                <div className="checkout-field">
                                    <label htmlFor="fullName">Full Name</label>

                                    <input
                                        id="fullName"
                                        name="fullName"
                                        type="text"
                                        placeholder="Enter your full name"
                                        minLength={3}
                                        maxLength={50}
                                        autoComplete="name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="checkout-field">
                                    <label htmlFor="phone">Phone Number</label>

                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        placeholder="03XXXXXXXXX"
                                        maxLength={11}
                                        autoComplete="tel"
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />

                                    <small>Enter your 11-digit Pakistani mobile number.</small>
                                </div>

                                <div className="checkout-field">
                                    <label htmlFor="address">Delivery Address</label>

                                    <textarea
                                        id="address"
                                        name="address"
                                        rows="4"
                                        placeholder="House number, street, area, city..."
                                        minLength={10}
                                        maxLength={300}
                                        autoComplete="street-address"
                                        value={formData.address}
                                        onChange={handleChange}
                                    />
                                </div>

                            </div>

                            {/* Payment Method */}
                            <div className="checkout-payment">

                                <div className="checkout-card-heading">
                                    <div className="checkout-heading-icon">💳</div>

                                    <div>
                                        <h2>Payment Method</h2>
                                        <p>Choose how you want to pay.</p>
                                    </div>
                                </div>

                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="Cash on Delivery"
                                        checked={
                                            formData.paymentMethod === "Cash on Delivery"
                                        }
                                        onChange={handleChange}
                                    />

                                    <span className="payment-option-icon">💵</span>

                                    <span className="payment-option-text">
                                        <strong>Cash on Delivery</strong>
                                        <small>Pay when your order arrives.</small>
                                    </span>

                                    <span className="payment-check">✓</span>
                                </label>

                            </div>

                            {/* Error Message */}
                            {errorMessage && (
                                <div className="checkout-error" role="alert">
                                    <span>⚠️</span>
                                    {errorMessage}
                                </div>
                            )}

                            {/* Success Message */}
                            {successMessage && (
                                <div className="order-success-message" role="status">

                                    <div className="success-icon">✓</div>

                                    <h3>Order Placed Successfully!</h3>

                                    <p>{successMessage}</p>

                                    <p>
                                        Thank you for choosing ZaikaGo.
                                        We will contact you regarding your delivery.
                                    </p>

                                    <Link
                                        to="/my-orders"
                                        className="success-orders-button"
                                    >
                                        View My Orders
                                    </Link>

                                    <Link
                                        to="/foods"
                                        className="success-shopping-link"
                                    >
                                        Continue Shopping
                                    </Link>

                                </div>
                            )}

                            {!successMessage && (
                                <button
                                    type="button"
                                    className="place-order-button"
                                    onClick={handlePlaceOrder}
                                    disabled={isSubmitting || cartItems.length === 0}
                                >
                                    {isSubmitting
                                        ? "Placing Your Order..."
                                        : "Place Order"}
                                    {!isSubmitting && <span> →</span>}
                                </button>
                            )}

                            <p className="checkout-secure-note">
                                🔒 Your order information is securely submitted.
                            </p>

                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="col-lg-5">
                        <div className="checkout-summary">

                            <div className="summary-heading">
                                <div>
                                    <span className="summary-eyebrow">YOUR SELECTION</span>
                                    <h2>Order Summary</h2>
                                </div>

                                <span className="summary-item-count">
                                    {totalItems} {totalItems === 1 ? "Item" : "Items"}
                                </span>
                            </div>

                            {cartItems.length === 0 ? (
                                <div className="checkout-empty-cart">
                                    <span>🛒</span>
                                    <p>Your cart is currently empty.</p>
                                    <Link to="/foods">Explore Foods →</Link>
                                </div>
                            ) : (
                                <div className="checkout-items">
                                    {cartItems.map((food) => (
                                        <div
                                            className="checkout-item"
                                            key={food.cartId || food._id}
                                        >
                                            <div className="checkout-item-info">
                                                <strong>{food.name}</strong>
                                                <span>Quantity: {food.quantity}</span>
                                            </div>

                                            <strong className="checkout-item-price">
                                                Rs. {formatPrice(
                                                    Number(food.price) * Number(food.quantity)
                                                )}
                                            </strong>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="checkout-summary-divider" />

                            <div className="checkout-summary-row">
                                <span>Subtotal</span>
                                <strong>Rs. {formatPrice(cartTotal)}</strong>
                            </div>

                            <div className="checkout-summary-row">
                                <span>Delivery Fee</span>
                                <strong className="free-delivery">FREE</strong>
                            </div>

                            <div className="checkout-summary-divider" />

                            <div className="checkout-total">
                                <span>Total Amount</span>
                                <strong>Rs. {formatPrice(cartTotal)}</strong>
                            </div>

                            <div className="checkout-delivery-note">
                                <span>🚚</span>
                                <p>
                                    Free delivery on your order. Sit back and get ready
                                    to enjoy your food!
                                </p>
                            </div>

                            <Link to="/cart" className="back-to-cart">
                                ← Back to Cart
                            </Link>

                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}

export default Checkout;
