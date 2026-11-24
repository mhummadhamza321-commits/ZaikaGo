
import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="footer-section">

            <div className="container">

                <div className="row g-4">

                    {/* Brand Section */}
                    <div className="col-lg-4 col-md-6 mb-3">

                        <Link to="/" className="footer-brand">
                            ZaikaGo <span>🍔</span>
                        </Link>

                        <p className="footer-description">
                            Your favorite food, delivered fresh to your
                            doorstep. From delicious Pakistani cuisine
                            to international favorites, satisfy your
                            cravings with ZaikaGo.
                        </p>

                        <div className="footer-tagline">
                            <span>🔥</span> Fresh Food. Fast Delivery.
                            Great Taste.
                        </div>

                    </div>

                    {/* Quick Links */}
                    <div className="col-lg-4 col-md-6 mb-3">

                        <h4>Quick Links</h4>

                        <ul className="footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/foods">Explore Foods</Link></li>
                            <li><Link to="/cart">Shopping Cart</Link></li>
                            <li><Link to="/my-orders">My Orders</Link></li>
                        </ul>

                    </div>

                    {/* Contact Section */}
                    <div className="col-lg-4 col-md-6 mb-3">

                        <h4>Get In Touch</h4>

                        <ul className="footer-links footer-contact">

                            <li>
                                <span>📧</span>
                                <a href="mailto:support@zaikago.com">
                                    support@zaikago.com
                                </a>
                            </li>

                            <li>
                                <span>📞</span>
                                <a href="tel:+923348043019">
                                    +92 334 8043019
                                </a>
                            </li>

                            <li>
                                <span>📍</span>
                                <span>Lahore, Pakistan</span>
                            </li>

                        </ul>

                    </div>

                </div>

                <hr />

                {/* Footer Bottom */}
                <div className="footer-bottom">

                    <p className="copyright">
                        © {new Date().getFullYear()} ZaikaGo.
                        All rights reserved.
                    </p>

                    <p className="copyright">
                        Crafted with ❤️ for food lovers.
                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;
