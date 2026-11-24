
import { Link } from "react-router-dom";

function CTA() {
    return (
        <section className="cta-section">

            <div className="cta-container">

                <span className="cta-eyebrow">
                    GOOD FOOD. GOOD MOOD. 🍔
                </span>

                <h2>
                    Hungry? <span>We've Got You Covered!</span>
                </h2>

                <p>
                    Your favorite flavors are just a click away.
                    Order delicious food and get it delivered
                    straight to your doorstep.
                </p>

                <Link to="/foods" className="cta-button">
                    Explore Our Menu <span>→</span>
                </Link>

                <div className="cta-note">
                    <span>🍕</span> Freshly Prepared
                    <span className="cta-dot">•</span>
                    <span>🚀</span> Delivered With Care
                </div>

            </div>

        </section>
    );
}

export default CTA;
