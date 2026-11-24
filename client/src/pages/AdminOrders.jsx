
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AdminOrders.css";

function AdminOrders() {
    const { token } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [updatingOrderId, setUpdatingOrderId] = useState(null);

    const API_URL = "http://localhost:5000/api/order";

    const statuses = [
        "Pending",
        "Preparing",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
    ];

    const currency = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0,
    });

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setErrorMessage("");

                const response = await axios.get(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setOrders(response.data.orders || []);
            } catch (error) {
                setErrorMessage(
                    error.response?.data?.message ||
                    "Unable to load orders."
                );
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchOrders();
        } else {
            setErrorMessage("Please log in again.");
            setLoading(false);
        }
    }, [token]);

    const handleStatusChange = async (orderId, status) => {
        try {
            setUpdatingOrderId(orderId);
            setErrorMessage("");
            setSuccessMessage("");

            const response = await axios.put(
                `${API_URL}/${orderId}`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? response.data.order
                        : order
                )
            );

            setSuccessMessage("Order status updated successfully.");
        } catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                "Failed to update order status."
            );
        } finally {
            setUpdatingOrderId(null);
        }
    };

    if (loading) {
        return <div className="admin-loading">Loading orders...</div>;
    }

    return (
        <main className="admin-orders-page">
            <div className="admin-orders-container">

                <div className="admin-orders-header">
                    <div>
                        <h1>Order Management</h1>
                        <p>Manage and track customer orders.</p>
                    </div>

                    <span className="admin-order-count">
                        {orders.length} Total Orders
                    </span>
                </div>

                {errorMessage && (
                    <p className="admin-message error">
                        {errorMessage}
                    </p>
                )}

                {successMessage && (
                    <p className="admin-message success">
                        {successMessage}
                    </p>
                )}

                {orders.length === 0 ? (
                    <div className="admin-empty">
                        <h3>No Orders Found</h3>
                        <p>Customer orders will appear here.</p>
                    </div>
                ) : (
                    <div className="admin-orders-list">

                        {orders.map((order) => (
                            <article
                                className="admin-order-card"
                                key={order._id}
                            >
                                <div className="admin-order-top">

                                    <div>
                                        <h3>
                                            Order #{order._id.slice(-8)}
                                        </h3>

                                        <p>
                                            {new Date(
                                                order.createdAt
                                            ).toLocaleString("en-PK")}
                                        </p>
                                    </div>

                                    <strong>
                                        {currency.format(order.totalPrice || 0)}
                                    </strong>

                                </div>

                                <div className="admin-customer-details">
                                    <p>
                                        <strong>Customer:</strong>{" "}
                                        {order.user?.username ||
                                            order.deliveryDetails?.fullName ||
                                            "Previous customer"}
                                    </p>

                                    <p>
                                        <strong>Phone:</strong>{" "}
                                        {order.deliveryDetails?.phone ||
                                            "Not available"}
                                    </p>

                                    <p>
                                        <strong>Address:</strong>{" "}
                                        {order.deliveryDetails?.address ||
                                            "Not available"}
                                    </p>
                                </div>

                                <div className="admin-order-items">
                                    <h4>Ordered Items</h4>

                                    {order.items?.length > 0 ? (
                                        order.items.map((item) => (
                                            <p key={item._id}>
                                                {item.food?.name ||
                                                    "Unavailable food"}{" "}
                                                × {item.quantity}
                                            </p>
                                        ))
                                    ) : (
                                        <p>No item details available.</p>
                                    )}
                                </div>

                                <div className="admin-status-control">
                                    <label>
                                        Order Status
                                    </label>

                                    <select
                                        value={order.status}
                                        disabled={
                                            updatingOrderId === order._id
                                        }
                                        onChange={(event) =>
                                            handleStatusChange(
                                                order._id,
                                                event.target.value
                                            )
                                        }
                                    >
                                        {statuses.map((status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {status}
                                            </option>
                                        ))}
                                    </select>

                                    {updatingOrderId === order._id && (
                                        <span>Updating...</span>
                                    )}
                                </div>

                            </article>
                        ))}

                    </div>
                )}

            </div>
        </main>
    );
}

export default AdminOrders;
