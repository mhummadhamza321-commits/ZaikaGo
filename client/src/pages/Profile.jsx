
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

const API_URL = "http://localhost:5000/api";

const EMPTY_ADDRESS = {
    address: "",
    area: "",
    city: "Lahore",
};

const EMPTY_PASSWORD = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
};

const readSavedAddress = () => {
    try {
        const storedAddress = localStorage.getItem("zaikagoAddress");
        return storedAddress ? JSON.parse(storedAddress) : null;
    } catch {
        return null;
    }
};

const formatPrice = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const getStatusClass = (status = "") =>
    status.toLowerCase().replace(/\s+/g, "-");

function Profile() {
    const { user } = useAuth();

    // Profile information
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: user?.username || "",
        email: user?.email || "",
        phone: user?.phone || "",
    });
    const [profileErrors, setProfileErrors] = useState({});
    const [profileMessage, setProfileMessage] = useState("");

    // Delivery address
    const [savedAddress, setSavedAddress] = useState(readSavedAddress);
    const [addressData, setAddressData] = useState(EMPTY_ADDRESS);
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [addressError, setAddressError] = useState("");
    const [addressMessage, setAddressMessage] = useState("");

    // Orders
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState("");

    // Password
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState(EMPTY_PASSWORD);
    const [passwordErrors, setPasswordErrors] = useState({});
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });
    const [passwordMessage, setPasswordMessage] = useState("");

    // Keep profile fields in sync with AuthContext user data.
    useEffect(() => {
        if (!user) return;

        setFormData({
            username: user.username || "",
            email: user.email || "",
            phone: user.phone || "",
        });
    }, [user]);

    // Fetch the customer's orders.
    useEffect(() => {
        const controller = new AbortController();

        const fetchOrders = async () => {
            setOrdersLoading(true);
            setOrdersError("");

            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in again to view your orders.");
                }

                const response = await fetch(
                    `${API_URL}/order/my-orders`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to load your order information.");
                }

                const data = await response.json();
                const customerOrders = Array.isArray(data.orders)
                    ? data.orders
                    : [];

                setOrders(
                    [...customerOrders].sort(
                        (a, b) =>
                            new Date(b.createdAt || 0) -
                            new Date(a.createdAt || 0)
                    )
                );
            } catch (error) {
                if (error.name !== "AbortError") {
                    setOrdersError(error.message || "Something went wrong.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setOrdersLoading(false);
                }
            }
        };

        fetchOrders();

        return () => controller.abort();
    }, []);

    // Derived order statistics.
    const orderStats = useMemo(() => {
        return {
            totalOrders: orders.length,
            deliveredOrders: orders.filter(
                (order) => order.status === "Delivered"
            ).length,
            totalSpent: orders.reduce(
                (total, order) => total + Number(order.totalPrice || 0),
                0
            ),
        };
    }, [orders]);

    const recentOrders = orders.slice(0, 3);

    const memberSince = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-PK", {
            month: "long",
            year: "numeric",
        })
        : "Not available";

    const passwordStrength = useMemo(() => {
        const password = passwordData.newPassword;

        if (!password) {
            return { label: "", score: 0 };
        }

        let score = 0;

        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (score <= 2) return { label: "Weak", score };
        if (score <= 4) return { label: "Medium", score };

        return { label: "Strong", score };
    }, [passwordData.newPassword]);

    // Profile handlers
    const handleProfileChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setProfileErrors((previous) => ({
            ...previous,
            [name]: "",
        }));

        setProfileMessage("");
    };

    const validateProfile = () => {
        const errors = {};

        if (formData.username.trim().length < 3) {
            errors.username = "Name must contain at least 3 characters.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            errors.email = "Enter a valid email address.";
        }

        if (!/^03[0-9]{9}$/.test(formData.phone.trim())) {
            errors.phone = "Enter a valid Pakistani number (03XXXXXXXXX).";
        }

        setProfileErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const handleProfileSubmit = (event) => {
        event.preventDefault();

        if (!validateProfile()) return;

        setProfileMessage(
            "Your information is valid, but profile saving is not connected to the backend yet."
        );
    };

    const handleProfileCancel = () => {
        setFormData({
            username: user?.username || "",
            email: user?.email || "",
            phone: user?.phone || "",
        });

        setProfileErrors({});
        setProfileMessage("");
        setIsEditing(false);
    };

    // Delivery address handlers
    const handleAddressChange = (event) => {
        const { name, value } = event.target;

        setAddressData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setAddressError("");
        setAddressMessage("");
    };

    const handleAddressSubmit = (event) => {
        event.preventDefault();

        if (addressData.address.trim().length < 10) {
            setAddressError("Please enter at least 10 characters for your address.");
            return;
        }

        if (addressData.area.trim().length < 2) {
            setAddressError("Please enter your area or locality.");
            return;
        }

        if (!addressData.city.trim()) {
            setAddressError("Please enter your city.");
            return;
        }

        const newAddress = {
            address: addressData.address.trim(),
            area: addressData.area.trim(),
            city: addressData.city.trim(),
        };

        try {
            localStorage.setItem(
                "zaikagoAddress",
                JSON.stringify(newAddress)
            );

            setSavedAddress(newAddress);
            setIsEditingAddress(false);
            setAddressError("");
            setAddressMessage("Your delivery address has been saved.");
        } catch {
            setAddressError("Unable to save your address in this browser.");
        }
    };

    const handleEditAddress = () => {
        setAddressData(savedAddress || EMPTY_ADDRESS);
        setAddressError("");
        setAddressMessage("");
        setIsEditingAddress(true);
    };

    const handleAddressCancel = () => {
        setAddressData(savedAddress || EMPTY_ADDRESS);
        setAddressError("");
        setIsEditingAddress(false);
    };

    const handleRemoveAddress = () => {
        const confirmed = window.confirm(
            "Are you sure you want to remove your saved delivery address?"
        );

        if (!confirmed) return;

        localStorage.removeItem("zaikagoAddress");
        setSavedAddress(null);
        setAddressData(EMPTY_ADDRESS);
        setAddressMessage("Your saved address has been removed.");
    };

    // Password handlers
    const handlePasswordChange = (event) => {
        const { name, value } = event.target;

        setPasswordData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setPasswordErrors((previous) => ({
            ...previous,
            [name]: "",
        }));

        setPasswordMessage("");
    };

    const validatePassword = () => {
        const errors = {};

        if (!passwordData.currentPassword) {
            errors.currentPassword = "Current password is required.";
        }

        if (passwordData.newPassword.length < 8) {
            errors.newPassword = "Password must contain at least 8 characters.";
        }

        if (
            passwordData.newPassword &&
            passwordData.currentPassword === passwordData.newPassword
        ) {
            errors.newPassword = "New password must differ from your current password.";
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            errors.confirmPassword = "Passwords do not match.";
        }

        setPasswordErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const handlePasswordSubmit = (event) => {
        event.preventDefault();

        if (!validatePassword()) return;

        setPasswordMessage(
            "Your password meets the validation rules. Password updating is not connected to the backend yet."
        );
    };

    const resetPasswordForm = () => {
        setPasswordData(EMPTY_PASSWORD);
        setPasswordErrors({});
        setPasswordMessage("");
        setShowPasswords({
            current: false,
            new: false,
            confirm: false,
        });
        setShowPasswordForm(false);
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords((previous) => ({
            ...previous,
            [field]: !previous[field],
        }));
    };

    if (!user) {
        return (
            <section className="profile-section">
                <div className="profile-container">
                    <div className="profile-state-card">
                        <span className="profile-state-icon">👤</span>
                        <h2>Profile Unavailable</h2>
                        <p>We couldn't load your account information.</p>
                        <Link to="/login" className="profile-primary-link">
                            Sign In
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="profile-section">
            <div className="profile-container">

                {/* Page heading */}
                <div className="profile-page-heading">
                    <div>
                        <span className="profile-eyebrow">YOUR ACCOUNT</span>
                        <h1 className="profile-title">My Profile</h1>
                        <p>Manage your personal information and orders.</p>
                    </div>

                    <span className="profile-welcome">
                        Welcome back, {user.username?.split(" ")[0] || "Customer"}!
                    </span>
                </div>

                {/* Quick actions */}
                <div className="profile-quick-actions">
                    <Link to="/foods" className="quick-action-card">
                        <span className="quick-action-icon">🍔</span>
                        <div>
                            <h4>Explore Foods</h4>
                            <p>Discover your next meal</p>
                        </div>
                        <span className="quick-action-arrow">→</span>
                    </Link>

                    <Link to="/cart" className="quick-action-card">
                        <span className="quick-action-icon">🛒</span>
                        <div>
                            <h4>My Cart</h4>
                            <p>Review your cart items</p>
                        </div>
                        <span className="quick-action-arrow">→</span>
                    </Link>

                    <Link to="/my-orders" className="quick-action-card">
                        <span className="quick-action-icon">📦</span>
                        <div>
                            <h4>My Orders</h4>
                            <p>Track your deliveries</p>
                        </div>
                        <span className="quick-action-arrow">→</span>
                    </Link>
                </div>

                {/* Order statistics */}
                <div className="profile-order-stats">
                    <div className="order-stat-card">
                        <span className="order-stat-icon">📦</span>
                        <div>
                            <h3>{ordersLoading ? "—" : orderStats.totalOrders}</h3>
                            <p>Total Orders</p>
                        </div>
                    </div>

                    <div className="order-stat-card">
                        <span className="order-stat-icon">✅</span>
                        <div>
                            <h3>{ordersLoading ? "—" : orderStats.deliveredOrders}</h3>
                            <p>Delivered Orders</p>
                        </div>
                    </div>

                    <div className="order-stat-card">
                        <span className="order-stat-icon">💰</span>
                        <div>
                            <h3>
                                {ordersLoading
                                    ? "—"
                                    : formatPrice(orderStats.totalSpent)}
                            </h3>
                            <p>Total Spent</p>
                        </div>
                    </div>
                </div>

                {/* Main profile card */}
                <div className="profile-card">

                    <div className="profile-header">
                        <div className="profile-avatar">
                            {(user.username || "U").charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-header-info">
                            <h2>{user.username || "ZaikaGo Customer"}</h2>
                            <p>{user.email}</p>

                            <span className="account-status-badge">
                                <span className="status-dot"></span>
                                Active Account
                            </span>
                        </div>

                        {!isEditing && (
                            <button
                                type="button"
                                className="profile-edit-btn profile-header-edit"
                                onClick={() => {
                                    setProfileMessage("");
                                    setIsEditing(true);
                                }}
                            >
                                ✏️ Edit Profile
                            </button>
                        )}
                    </div>

                    {/* Profile details */}
                    {!isEditing ? (
                        <div className="profile-details">
                            <div className="profile-field">
                                <label>Full Name</label>
                                <p>{user.username || "Not provided"}</p>
                            </div>

                            <div className="profile-field">
                                <label>Email Address</label>
                                <p>{user.email || "Not provided"}</p>
                            </div>

                            <div className="profile-field">
                                <label>Phone Number</label>
                                <p>{user.phone || "Not provided"}</p>
                            </div>

                            <div className="profile-field">
                                <label>Account ID</label>
                                <p>{user._id || "Not available"}</p>
                            </div>

                            <div className="profile-field">
                                <label>Member Since</label>
                                <p>{memberSince}</p>
                            </div>
                        </div>
                    ) : (
                        <form
                            className="profile-edit-form"
                            onSubmit={handleProfileSubmit}
                            noValidate
                        >
                            <div className="profile-form-heading">
                                <h3>Edit Personal Information</h3>
                                <p>Update the details associated with your account.</p>
                            </div>

                            <div className="profile-form-grid">
                                <div className="profile-input-group">
                                    <label htmlFor="profile-username">Full Name</label>
                                    <input
                                        id="profile-username"
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleProfileChange}
                                        className={profileErrors.username ? "input-error" : ""}
                                        autoComplete="name"
                                    />
                                    {profileErrors.username && (
                                        <small className="profile-error">
                                            {profileErrors.username}
                                        </small>
                                    )}
                                </div>

                                <div className="profile-input-group">
                                    <label htmlFor="profile-email">Email Address</label>
                                    <input
                                        id="profile-email"
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleProfileChange}
                                        className={profileErrors.email ? "input-error" : ""}
                                        autoComplete="email"
                                    />
                                    {profileErrors.email && (
                                        <small className="profile-error">
                                            {profileErrors.email}
                                        </small>
                                    )}
                                </div>

                                <div className="profile-input-group">
                                    <label htmlFor="profile-phone">Phone Number</label>
                                    <input
                                        id="profile-phone"
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleProfileChange}
                                        placeholder="03XXXXXXXXX"
                                        className={profileErrors.phone ? "input-error" : ""}
                                        autoComplete="tel"
                                    />
                                    {profileErrors.phone && (
                                        <small className="profile-error">
                                            {profileErrors.phone}
                                        </small>
                                    )}
                                </div>
                            </div>

                            {profileMessage && (
                                <p className="profile-info-message" role="status">
                                    {profileMessage}
                                </p>
                            )}

                            <div className="profile-form-actions">
                                <button
                                    type="button"
                                    className="profile-cancel-btn"
                                    onClick={handleProfileCancel}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="profile-save-btn">
                                    Validate Details
                                </button>
                            </div>

                            <p className="profile-edit-note">
                                Profile changes will be saved once the profile update
                                API is connected.
                            </p>
                        </form>
                    )}

                    {/* Delivery address */}
                    <div className="delivery-address-section">
                        <div className="delivery-address-header">
                            <div>
                                <span className="profile-section-label">DELIVERY DETAILS</span>
                                <h3>Default Delivery Address</h3>
                                <p>Keep your preferred delivery location handy.</p>
                            </div>

                            {!isEditingAddress && (
                                <button
                                    type="button"
                                    className="profile-outline-btn"
                                    onClick={
                                        savedAddress
                                            ? handleEditAddress
                                            : () => setIsEditingAddress(true)
                                    }
                                >
                                    {savedAddress ? "✏️ Edit Address" : "+ Add Address"}
                                </button>
                            )}
                        </div>

                        {isEditingAddress ? (
                            <form
                                className="profile-edit-form address-form"
                                onSubmit={handleAddressSubmit}
                                noValidate
                            >
                                <div className="profile-input-group">
                                    <label htmlFor="delivery-address">
                                        Complete Address
                                    </label>
                                    <textarea
                                        id="delivery-address"
                                        name="address"
                                        rows="3"
                                        value={addressData.address}
                                        onChange={handleAddressChange}
                                        placeholder="House number, street, building..."
                                    />
                                </div>

                                <div className="profile-form-grid">
                                    <div className="profile-input-group">
                                        <label htmlFor="delivery-area">
                                            Area / Locality
                                        </label>
                                        <input
                                            id="delivery-area"
                                            type="text"
                                            name="area"
                                            value={addressData.area}
                                            onChange={handleAddressChange}
                                            placeholder="e.g. Johar Town"
                                        />
                                    </div>

                                    <div className="profile-input-group">
                                        <label htmlFor="delivery-city">City</label>
                                        <input
                                            id="delivery-city"
                                            type="text"
                                            name="city"
                                            value={addressData.city}
                                            onChange={handleAddressChange}
                                            placeholder="Your city"
                                        />
                                    </div>
                                </div>

                                {addressError && (
                                    <p className="profile-error-message" role="alert">
                                        {addressError}
                                    </p>
                                )}

                                <div className="profile-form-actions">
                                    <button
                                        type="button"
                                        className="profile-cancel-btn"
                                        onClick={handleAddressCancel}
                                    >
                                        Cancel
                                    </button>

                                    <button type="submit" className="profile-save-btn">
                                        Save Address
                                    </button>
                                </div>
                            </form>
                        ) : savedAddress ? (
                            <div className="saved-address-card">
                                <span className="saved-address-icon">📍</span>

                                <div className="saved-address-content">
                                    <span className="saved-address-tag">
                                        DEFAULT ADDRESS
                                    </span>
                                    <p>
                                        <strong>Address:</strong> {savedAddress.address}
                                    </p>
                                    <p>
                                        <strong>Area:</strong> {savedAddress.area}
                                    </p>
                                    <p>
                                        <strong>City:</strong> {savedAddress.city}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="remove-address-btn"
                                    onClick={handleRemoveAddress}
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <div className="address-empty">
                                <span>📍</span>
                                <div>
                                    <h4>No delivery address saved</h4>
                                    <p>Add your address to make future checkouts easier.</p>
                                </div>
                            </div>
                        )}

                        {addressMessage && (
                            <p className="profile-success-message" role="status">
                                {addressMessage}
                            </p>
                        )}
                    </div>

                    {/* Password section */}
                    <div className="password-section">
                        <div className="password-section-header">
                            <div>
                                <span className="profile-section-label">ACCOUNT SECURITY</span>
                                <h3>Password & Security</h3>
                                <p>Keep your ZaikaGo account secure.</p>
                            </div>

                            <button
                                type="button"
                                className="profile-outline-btn"
                                onClick={() => {
                                    if (showPasswordForm) {
                                        resetPasswordForm();
                                    } else {
                                        setPasswordMessage("");
                                        setShowPasswordForm(true);
                                    }
                                }}
                            >
                                {showPasswordForm ? "Close" : "🔒 Change Password"}
                            </button>
                        </div>

                        {showPasswordForm && (
                            <form
                                className="profile-edit-form password-form"
                                onSubmit={handlePasswordSubmit}
                                noValidate
                            >
                                <div className="profile-input-group">
                                    <label htmlFor="current-password">
                                        Current Password
                                    </label>
                                    <div className="password-input-wrapper">
                                        <input
                                            id="current-password"
                                            type={showPasswords.current ? "text" : "password"}
                                            name="currentPassword"
                                            value={passwordData.currentPassword}
                                            onChange={handlePasswordChange}
                                            autoComplete="current-password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => togglePasswordVisibility("current")}
                                        >
                                            {showPasswords.current ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                    {passwordErrors.currentPassword && (
                                        <small className="profile-error">
                                            {passwordErrors.currentPassword}
                                        </small>
                                    )}
                                </div>

                                <div className="profile-form-grid">
                                    <div className="profile-input-group">
                                        <label htmlFor="new-password">New Password</label>
                                        <div className="password-input-wrapper">
                                            <input
                                                id="new-password"
                                                type={showPasswords.new ? "text" : "password"}
                                                name="newPassword"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => togglePasswordVisibility("new")}
                                            >
                                                {showPasswords.new ? "Hide" : "Show"}
                                            </button>
                                        </div>
                                        {passwordErrors.newPassword && (
                                            <small className="profile-error">
                                                {passwordErrors.newPassword}
                                            </small>
                                        )}
                                    </div>

                                    <div className="profile-input-group">
                                        <label htmlFor="confirm-password">
                                            Confirm New Password
                                        </label>
                                        <div className="password-input-wrapper">
                                            <input
                                                id="confirm-password"
                                                type={showPasswords.confirm ? "text" : "password"}
                                                name="confirmPassword"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordChange}
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => togglePasswordVisibility("confirm")}
                                            >
                                                {showPasswords.confirm ? "Hide" : "Show"}
                                            </button>
                                        </div>
                                        {passwordErrors.confirmPassword && (
                                            <small className="profile-error">
                                                {passwordErrors.confirmPassword}
                                            </small>
                                        )}
                                    </div>
                                </div>

                                {passwordData.newPassword && (
                                    <div className="password-strength">
                                        <div className="password-strength-header">
                                            <span>Password Strength</span>
                                            <strong className={`strength-${passwordStrength.label.toLowerCase()}`}>
                                                {passwordStrength.label}
                                            </strong>
                                        </div>

                                        <div className="strength-bars">
                                            {[1, 2, 3, 4, 5].map((bar) => (
                                                <span
                                                    key={bar}
                                                    className={
                                                        bar <= passwordStrength.score
                                                            ? `strength-bar strength-${passwordStrength.label.toLowerCase()}`
                                                            : "strength-bar"
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {passwordMessage && (
                                    <p className="profile-info-message" role="status">
                                        {passwordMessage}
                                    </p>
                                )}

                                <div className="profile-form-actions">
                                    <button
                                        type="button"
                                        className="profile-cancel-btn"
                                        onClick={resetPasswordForm}
                                    >
                                        Cancel
                                    </button>

                                    <button type="submit" className="profile-save-btn">
                                        Validate Password
                                    </button>
                                </div>

                                <p className="profile-edit-note">
                                    Password changes will be enabled after backend
                                    integration. This form does not change your password.
                                </p>
                            </form>
                        )}
                    </div>

                    {/* Recent orders */}
                    <div className="recent-orders-section">
                        <div className="recent-orders-header">
                            <div>
                                <span className="profile-section-label">ORDER ACTIVITY</span>
                                <h3>Recent Orders</h3>
                            </div>

                            <Link to="/my-orders" className="view-all-orders">
                                View All Orders →
                            </Link>
                        </div>

                        {ordersLoading ? (
                            <div className="recent-orders-message">
                                <span className="profile-loader"></span>
                                <p>Loading your recent orders...</p>
                            </div>
                        ) : ordersError ? (
                            <div className="recent-orders-message">
                                <p>{ordersError}</p>
                                <button
                                    type="button"
                                    className="profile-outline-btn"
                                    onClick={() => window.location.reload()}
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : recentOrders.length === 0 ? (
                            <div className="recent-orders-message">
                                <span>🛍️</span>
                                <h4>No orders yet</h4>
                                <p>Your recent orders will appear here.</p>
                                <Link to="/foods" className="profile-primary-link">
                                    Explore Foods
                                </Link>
                            </div>
                        ) : (
                            <div className="recent-orders-list">
                                {recentOrders.map((order) => (
                                    <div className="recent-order-item" key={order._id}>
                                        <div className="recent-order-info">
                                            <span className="recent-order-icon">📦</span>
                                            <div>
                                                <h4>
                                                    Order #
                                                    {order._id
                                                        ? order._id.slice(-6).toUpperCase()
                                                        : "N/A"}
                                                </h4>
                                                <p>{formatDate(order.createdAt)}</p>
                                            </div>
                                        </div>

                                        <div className="recent-order-summary">
                                            <strong>{formatPrice(order.totalPrice)}</strong>
                                            <span
                                                className={`order-status ${getStatusClass(order.status)}`}
                                            >
                                                {order.status || "Pending"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <p className="profile-footer-note">
                    Thank you for choosing <strong>ZaikaGo</strong>. Good food,
                    delivered with care. ❤️
                </p>
            </div>
        </section>
    );
}

export default Profile;
