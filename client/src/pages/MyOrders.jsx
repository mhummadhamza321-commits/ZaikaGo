import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./MyOrders.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please login to view your orders.");
                    return;
                }

                const response = await axios.get(
                    "http://localhost:5000/api/order/my-orders",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setOrders(response.data.orders || []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your orders. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-PK");

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString("en-PK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getStatusClass = (status) => {
        const statusClasses = {
            Pending: "pending",
            Preparing: "preparing",
            "Out for Delivery": "out-for-delivery",
            Delivered: "delivered",
            Cancelled: "cancelled"
        };

        return statusClasses[status] || "pending";
    };

    const getStatusStep = (status) => {
        const statusSteps = {
            Pending: 0,
            Preparing: 1,
            "Out for Delivery": 2,
            Delivered: 3
        };

        return statusSteps[status] ?? -1;
    };

    const trackingStatuses = [
        "Pending",
        "Preparing",
        "Out for Delivery",
        "Delivered"
    ];

    const getTotalItems = (items = []) =>
        items.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );

    return (
        <section className="my-orders-section">
            <div className="container">

                {/* Page Heading */}
                <div className="my-orders-heading">
                    <span className="my-orders-eyebrow">
                        YOUR ZAikAGO EXPERIENCE
                    </span>

                    <h1 className="my-orders-title">
                        My <span>Orders</span>
                    </h1>

                    <p>
                        Track your orders and revisit your delicious selections.
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="orders-state">
                        <div className="orders-loader"></div>
                        <h3>Loading Your Orders</h3>
                        <p>Please wait while we retrieve your order history.</p>
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="orders-state orders-error">
                        <div className="orders-state-icon">⚠️</div>
                        <h3>Unable to Load Orders</h3>
                        <p>{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && orders.length === 0 && (
                    <div className="my-orders-empty">
                        <div className="empty-orders-icon">🛍️</div>

                        <h3>No Orders Yet</h3>

                        <p>
                            You haven't placed any orders yet.
                            Explore our menu and discover something delicious!
                        </p>

                        <Link to="/foods" className="orders-explore-button">
                            Explore Foods →
                        </Link>
                    </div>
                )}

                {/* Orders List */}
                {!loading && !error && orders.length > 0 && (
                    <>
                        <div className="orders-overview">
                            <div>
                                <span className="orders-overview-label">
                                    TOTAL ORDERS
                                </span>

                                <strong>{orders.length}</strong>
                            </div>

                            <div>
                                <span className="orders-overview-label">
                                    ORDER ITEMS
                                </span>

                                <strong>
                                    {orders.reduce(
                                        (total, order) =>
                                            total + getTotalItems(order.items),
                                        0
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="my-orders-list">
                            {orders.map((order) => {
                                const items = order.items || [];
                                const totalItems = getTotalItems(items);
                                const currentStep = getStatusStep(order.status);

                                return (
                                    <article
                                        className="my-order-card"
                                        key={order._id}
                                    >

                                        {/* Order Header */}
                                        <div className="my-order-header">

                                            <div className="my-order-heading-info">
                                                <span className="order-label">
                                                    ORDER ID
                                                </span>

                                                <h2 className="my-order-id">
                                                    #{order._id}
                                                </h2>
                                            </div>

                                            <span
                                                className={`my-order-status ${getStatusClass(order.status)}`}
                                            >
                                                <span className="status-dot"></span>
                                                {order.status}
                                            </span>

                                        </div>

                                        {/* Order Information */}
                                        <div className="my-order-info">

                                            <div>
                                                <span className="order-info-icon">📅</span>

                                                <span>
                                                    {formatDate(order.createdAt)}
                                                </span>
                                            </div>

                                            <div>
                                                <span className="order-info-icon">🍔</span>

                                                <span>
                                                    {totalItems} {totalItems === 1 ? "Item" : "Items"}
                                                </span>
                                            </div>

                                        </div>

                                        {/* Ordered Items */}
                                        <div className="my-order-items">

                                            <h3>Order Items</h3>

                                            {items.map((item, index) => {
                                                const itemPrice =
                                                    Number(item.price || 0) * Number(item.quantity || 0);

                                                return (
                                                    <div
                                                        className="my-order-item"
                                                        key={item._id || `${order._id}-${index}`}
                                                    >
                                                        <div className="my-order-item-name">
                                                            <span className="item-bullet">•</span>

                                                            <span>
                                                                {item.name || item.food?.name || "Food"}
                                                            </span>

                                                            <span className="item-quantity">
                                                                × {item.quantity}
                                                            </span>
                                                        </div>

                                                        <strong>
                                                            Rs. {formatPrice(itemPrice)}
                                                        </strong>
                                                    </div>
                                                );
                                            })}

                                        </div>

                                        {/* Order Tracking */}
                                        {order.status !== "Cancelled" && (
                                            <div className="order-tracking">

                                                <div className="tracking-heading">
                                                    <h3>Order Progress</h3>
                                                    <span>{order.status}</span>
                                                </div>

                                                <div className="tracking-steps">
                                                    {trackingStatuses.map(
                                                        (step, index) => (
                                                            <div
                                                                className={`tracking-step ${index <= currentStep
                                                                    ? "active"
                                                                    : ""
                                                                    }`}
                                                                key={step}
                                                            >
                                                                <div className="tracking-circle">
                                                                    {index < currentStep
                                                                        ? "✓"
                                                                        : index + 1}
                                                                </div>

                                                                <span>{step}</span>
                                                            </div>
                                                        )
                                                    )}
                                                </div>

                                            </div>
                                        )}

                                        {/* Cancelled Message */}
                                        {order.status === "Cancelled" && (
                                            <div className="order-cancelled-message">
                                                <span>✕</span>
                                                This order has been cancelled.
                                            </div>
                                        )}

                                        {/* Order Total */}
                                        <div className="my-order-footer">

                                            <div className="my-order-total">
                                                <span>Total Amount</span>

                                                <strong>
                                                    Rs. {formatPrice(order.totalPrice)}
                                                </strong>
                                            </div>

                                        </div>

                                        {/* Expandable Details */}
                                        <details className="my-order-details">

                                            <summary>
                                                <span>View Order Details</span>
                                            </summary>

                                            <div className="order-details-content">

                                                <h3>Delivery Information</h3>

                                                <div className="delivery-detail-row">
                                                    <span>Customer Name</span>
                                                    <strong>
                                                        {order.deliveryDetails?.fullName || "Not available"}
                                                    </strong>
                                                </div>

                                                <div className="delivery-detail-row">
                                                    <span>Phone Number</span>
                                                    <strong>
                                                        {order.deliveryDetails?.phone || "Not available"}
                                                    </strong>
                                                </div>

                                                <div className="delivery-detail-row">
                                                    <span>Delivery Address</span>
                                                    <strong>
                                                        {order.deliveryDetails?.address || "Not available"}
                                                    </strong>
                                                </div>

                                                <div className="delivery-detail-row">
                                                    <span>Payment Method</span>
                                                    <strong>
                                                        {order.deliveryDetails?.paymentMethod ||
                                                            order.paymentMethod ||
                                                            "Cash on Delivery"}
                                                    </strong>
                                                </div>

                                                <div className="order-details-total">
                                                    <span>Order Total</span>

                                                    <strong>
                                                        Rs. {formatPrice(order.totalPrice)}
                                                    </strong>
                                                </div>

                                            </div>

                                        </details>

                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}

            </div>
        </section>
    );
}

export default MyOrders;