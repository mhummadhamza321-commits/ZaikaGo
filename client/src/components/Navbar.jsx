
import { useState, useContext } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
    const { cartItems } = useContext(CartContext);
    const { isLoggedIn, user, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const isAdmin = isLoggedIn && user?.role === "admin";

    const cartCount = cartItems.reduce(
        (total, food) => total + food.quantity,
        0
    );

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/login", { replace: true });
    };

    const navClass = ({ isActive }) =>
        `zg-nav-link ${isActive ? "active" : ""}`;

    return (
        <nav className="zg-navbar">
            <div className="zg-navbar-container">

                {/* Logo */}
                <Link to="/" className="zg-brand" onClick={closeMenu}>
                    Zaika<span>Go</span>
                    <span className="zg-brand-icon">🍔</span>
                </Link>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    className="zg-menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

                {/* Navigation */}
                <div className={`zg-nav-content ${menuOpen ? "show" : ""}`}>

                    <div className="zg-nav-links">

                        <NavLink
                            to="/"
                            end
                            className={navClass}
                            onClick={closeMenu}
                        >
                            Home
                        </NavLink>

                        <NavLink
                            to="/foods"
                            className={navClass}
                            onClick={closeMenu}
                        >
                            Foods
                        </NavLink>

                        {isLoggedIn && (
                            <>
                                <NavLink
                                    to="/my-orders"
                                    className={navClass}
                                    onClick={closeMenu}
                                >
                                    My Orders
                                </NavLink>

                                <NavLink
                                    to="/profile"
                                    className={navClass}
                                    onClick={closeMenu}
                                >
                                    My Profile
                                </NavLink>
                            </>
                        )}

                        {/* Admin Navigation */}
                        {isAdmin && (
                            <>
                                <NavLink
                                    to="/admin"
                                    end
                                    className={navClass}
                                    onClick={closeMenu}
                                >
                                    Admin Dashboard
                                </NavLink>

                                <NavLink
                                    to="/admin/orders"
                                    className={navClass}
                                    onClick={closeMenu}
                                >
                                    Manage Orders
                                </NavLink>
                            </>
                        )}

                    </div>

                    {/* Right Side Actions */}
                    <div className="zg-nav-actions">

                        <Link
                            to="/cart"
                            className="zg-cart-link"
                            onClick={closeMenu}
                            aria-label={`Shopping cart, ${cartCount} items`}
                        >
                            <span className="zg-cart-icon">🛒</span>
                            <span className="zg-cart-count">
                                {cartCount}
                            </span>
                        </Link>

                        {isLoggedIn ? (
                            <button
                                type="button"
                                className="zg-auth-button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="zg-login-link"
                                    onClick={closeMenu}
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="zg-auth-button"
                                    onClick={closeMenu}
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}

                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
