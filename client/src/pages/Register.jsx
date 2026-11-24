
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...registerData } = formData;

            await axios.post(
                "http://localhost:5000/api/auth/register",
                registerData
            );

            navigate("/login", {
                replace: true,
                state: {
                    message: "Account created successfully. Please log in."
                }
            });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="login-section">
            <div className="login-layout">
                <div className="login-brand">
                    <span className="login-logo">
                        Zaika<span>Go</span>
                    </span>

                    <p className="login-eyebrow">
                        YOUR NEXT FAVOURITE MEAL
                    </p>

                    <h2>Good food starts with a great account.</h2>

                    <p className="login-description">
                        Join ZaikaGo and get ready to explore your
                        favourite Pakistani, fast-food and Italian dishes.
                    </p>

                    <div className="login-perks">
                        <span>✓ Quick and easy ordering</span>
                        <span>✓ Your own shopping cart</span>
                        <span>✓ A delicious experience awaits</span>
                    </div>
                </div>

                <div className="login-card register-card">
                    <div className="login-card-heading">
                        <p className="login-welcome">JOIN ZAIKAGO</p>
                        <h1>Create account</h1>
                        <p>Enter your details to get started.</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Username</label>
                            <input
                                type="text"
                                name="username"
                                className="form-control login-input"
                                placeholder="Choose a username"
                                value={formData.username}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Email address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-control login-input"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Phone number</label>
                            <input
                                type="tel"
                                name="phone"
                                className="form-control login-input"
                                placeholder="03XXXXXXXXX"
                                value={formData.phone}
                                onChange={handleChange}
                                autoComplete="tel"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-control login-input"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label">
                                Confirm password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                className="form-control login-input"
                                placeholder="Enter password again"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create account"}
                            {!loading && <span>→</span>}
                        </button>
                    </form>

                    <div className="login-divider">
                        <span>ALREADY A MEMBER?</span>
                    </div>

                    <p className="login-register">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </div>
        </section>
    );
}

export default Register;
