
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

function AdminDashboard() {
    const { token } = useAuth();

    const [stats, setStats] = useState({});
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [todayRevenue, setTodayRevenue] = useState(0);
    const [bestSellingFoods, setBestSellingFoods] = useState([]);
    const [revenueByStatus, setRevenueByStatus] = useState([]);
    const [dailyOrderStats, setDailyOrderStats] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const API_URL = "http://localhost:5000/api/order";

    const currency = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0,
    });

    // =================================
    // FETCH DASHBOARD DATA
    // =================================

    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (!token) {
            setErrorMessage("Please log in again.");
            setLoading(false);
            return;
        }

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setErrorMessage("");

        try {
            const headers = {
                Authorization: `Bearer ${token}`,
            };

            const [
                statsResponse,
                revenueResponse,
                todayRevenueResponse,
                bestSellingResponse,
                revenueByStatusResponse,
                dailyStatsResponse,
                ordersResponse,
            ] = await Promise.all([
                axios.get(`${API_URL}/stats`, { headers }),
                axios.get(`${API_URL}/revenue`, { headers }),
                axios.get(`${API_URL}/today-revenue`, { headers }),
                axios.get(`${API_URL}/best-selling-foods`, { headers }),
                axios.get(`${API_URL}/revenue-by-status`, { headers }),
                axios.get(`${API_URL}/daily-order-stats`, { headers }),
                axios.get(`${API_URL}`, { headers }),
            ]);

            setStats(statsResponse.data);
            setTotalRevenue(revenueResponse.data.totalRevenue || 0);
            setTodayRevenue(todayRevenueResponse.data.totalRevenue || 0);

            setBestSellingFoods(
                bestSellingResponse.data.bestSellingFoods || []
            );

            setRevenueByStatus(
                revenueByStatusResponse.data.revenueByStatus || []
            );

            setDailyOrderStats(
                dailyStatsResponse.data.dailyOrderStats || []
            );

            // Backend returns newest orders first.
            // Display only the five newest orders.
            setRecentOrders(
                (ordersResponse.data.orders || []).slice(0, 5)
            );

        } catch (error) {
            console.error("Admin dashboard error:", error);

            setErrorMessage(
                error.response?.data?.message ||
                "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // =================================
    // SUMMARY CARDS
    // =================================

    const summaryCards = [
        {
            title: "Total Orders",
            value: stats.totalOrders || 0,
            icon: "📦",
        },
        {
            title: "Pending Orders",
            value: stats.pending || 0,
            icon: "⏳",
        },
        {
            title: "Preparing",
            value: stats.preparing || 0,
            icon: "👨‍🍳",
        },
        {
            title: "Out for Delivery",
            value: stats.outForDelivery || 0,
            icon: "🛵",
        },
        {
            title: "Delivered",
            value: stats.delivered || 0,
            icon: "✅",
        },
        {
            title: "Cancelled",
            value: stats.cancelled || 0,
            icon: "❌",
        },
    ];

    const recentDailyStats = dailyOrderStats.slice(-7);

    const maxDailyOrders = Math.max(
        ...recentDailyStats.map((item) => item.totalOrders || 0),
        1
    );

    const maxStatusRevenue = Math.max(
        ...revenueByStatus.map((item) => item.totalRevenue || 0),
        1
    );

    // =================================
    // LOADING STATE
    // =================================

    if (loading) {
        return (
            <div className="admin-dashboard-loading">
                Loading dashboard...
            </div>
        );
    }

    // =================================
    // DASHBOARD UI
    // =================================

    return (
        <main className="admin-dashboard-page">

            <div className="admin-dashboard-container">

                {/* Dashboard Heading */}

                <header className="admin-dashboard-header">

                    <div>
                        <span className="admin-dashboard-eyebrow">
                            ZAIKAGO ADMIN PANEL
                        </span>

                        <h1>Dashboard Overview</h1>

                        <p>
                            Monitor your orders, revenue, and restaurant
                            performance.
                        </p>
                    </div>

                    <div className="admin-dashboard-header-actions">

                        <span className="admin-dashboard-date">
                            {new Date().toLocaleDateString("en-PK", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })}
                        </span>

                        <button
                            type="button"
                            className="admin-refresh-button"
                            onClick={() => fetchDashboardData(true)}
                            disabled={refreshing}
                        >
                            {refreshing ? "↻ Refreshing..." : "↻ Refresh Data"}
                        </button>

                    </div>

                </header>

                {/* Error Message */}

                {errorMessage && (
                    <div className="admin-dashboard-error">
                        {errorMessage}
                    </div>
                )}

                {/* Revenue Overview */}

                <section className="admin-revenue-overview">

                    <div className="admin-revenue-card">
                        <span>Total Revenue</span>

                        <h2>{currency.format(totalRevenue)}</h2>

                        <p>Excludes cancelled orders</p>
                    </div>

                    <div className="admin-revenue-card">
                        <span>Today's Revenue</span>

                        <h2>{currency.format(todayRevenue)}</h2>

                        <p>Revenue generated today</p>
                    </div>

                </section>

                {/* Order Statistics */}

                <section className="admin-summary-section">

                    <div className="admin-section-heading">
                        <h2>Order Statistics</h2>
                        <p>Current order status overview</p>
                    </div>

                    <div className="admin-summary-grid">

                        {summaryCards.map((card) => (
                            <div
                                className="admin-summary-card"
                                key={card.title}
                            >
                                <div className="admin-summary-card-top">
                                    <span>{card.title}</span>

                                    <span className="admin-summary-icon">
                                        {card.icon}
                                    </span>
                                </div>

                                <strong>{card.value}</strong>
                            </div>
                        ))}

                    </div>

                </section>

                {/* Recent Orders */}

                <section className="admin-chart-section">

                    <div className="admin-section-heading admin-recent-orders-heading">

                        <div>
                            <h2>Recent Orders</h2>
                            <p>Your five latest customer orders</p>
                        </div>

                        <Link
                            to="/admin/orders"
                            className="admin-view-all-link"
                        >
                            View All Orders →
                        </Link>

                    </div>

                    {recentOrders.length === 0 ? (

                        <p className="admin-chart-empty">
                            No orders available.
                        </p>

                    ) : (

                        <div className="admin-recent-orders-list">

                            {recentOrders.map((order) => {

                                const customerName =
                                    order.user?.username ||
                                    order.deliveryDetails?.fullName ||
                                    "Previous customer";

                                const statusClass = (
                                    order.status || "Pending"
                                )
                                    .toLowerCase()
                                    .replace(/\s+/g, "-");

                                return (
                                    <div
                                        className="admin-recent-order-item"
                                        key={order._id}
                                    >

                                        <div className="admin-recent-order-main">

                                            <strong>
                                                #{order._id.slice(-8)}
                                            </strong>

                                            <span>{customerName}</span>

                                            <small>
                                                {order.items?.length || 0} item(s)
                                                {" · "}
                                                {new Date(
                                                    order.createdAt
                                                ).toLocaleDateString("en-PK")}
                                            </small>

                                        </div>

                                        <div className="admin-recent-order-actions">

                                            <span
                                                className={`admin-order-status ${statusClass}`}
                                            >
                                                {order.status}
                                            </span>

                                            <strong className="admin-recent-order-total">
                                                {currency.format(
                                                    order.totalPrice || 0
                                                )}
                                            </strong>

                                            <Link
                                                to="/admin/orders"
                                                className="admin-manage-order-link"
                                            >
                                                Manage
                                            </Link>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    )}

                </section>

                {/* Daily Orders */}

                <section className="admin-chart-section">

                    <div className="admin-section-heading">
                        <h2>Daily Orders</h2>
                        <p>Order activity over the latest available days</p>
                    </div>

                    {recentDailyStats.length === 0 ? (

                        <p className="admin-chart-empty">
                            No daily order data available.
                        </p>

                    ) : (

                        <div className="admin-daily-chart">

                            {recentDailyStats.map((item) => (

                                <div
                                    className="admin-daily-chart-column"
                                    key={item.date}
                                >

                                    <strong>{item.totalOrders}</strong>

                                    <div className="admin-daily-bar-area">
                                        <div
                                            className="admin-daily-bar"
                                            style={{
                                                height: `${(item.totalOrders /
                                                        maxDailyOrders) * 100
                                                    }%`,
                                            }}
                                        />
                                    </div>

                                    <span>
                                        {new Date(
                                            `${item.date}T00:00:00`
                                        ).toLocaleDateString("en-PK", {
                                            day: "numeric",
                                            month: "short",
                                        })}
                                    </span>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Best Selling Foods */}

                <section className="admin-chart-section">

                    <div className="admin-section-heading">
                        <h2>Best-Selling Foods</h2>
                        <p>Your top five food items by quantity sold</p>
                    </div>

                    {bestSellingFoods.length === 0 ? (

                        <p className="admin-chart-empty">
                            No sales data available.
                        </p>

                    ) : (

                        <div className="admin-best-selling-list">

                            {bestSellingFoods.map((item, index) => (

                                <div
                                    className="admin-best-selling-item"
                                    key={item.food?._id || index}
                                >

                                    <span className="admin-food-rank">
                                        #{index + 1}
                                    </span>

                                    <span className="admin-food-name">
                                        {item.food?.name || "Unknown food"}
                                    </span>

                                    <strong>
                                        {item.totalSold} sold
                                    </strong>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Revenue By Status */}

                <section className="admin-chart-section">

                    <div className="admin-section-heading">
                        <h2>Revenue by Order Status</h2>
                        <p>Revenue distribution across order statuses</p>
                    </div>

                    {revenueByStatus.length === 0 ? (

                        <p className="admin-chart-empty">
                            No revenue breakdown available.
                        </p>

                    ) : (

                        <div className="admin-status-revenue-list">

                            {revenueByStatus.map((item) => (

                                <div
                                    className="admin-status-revenue-item"
                                    key={item.status}
                                >

                                    <div className="admin-status-revenue-info">

                                        <strong>{item.status}</strong>

                                        <span>
                                            {currency.format(
                                                item.totalRevenue || 0
                                            )}
                                        </span>

                                    </div>

                                    <div className="admin-revenue-bar-track">

                                        <div
                                            className="admin-revenue-bar"
                                            style={{
                                                width: `${(item.totalRevenue /
                                                        maxStatusRevenue) * 100
                                                    }%`,
                                            }}
                                        />

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </div>

        </main>
    );
}

export default AdminDashboard;
