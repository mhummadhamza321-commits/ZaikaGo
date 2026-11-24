import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                formData
            );

            const { token, user } = response.data;

            login(token, user);
            navigate("/", { replace: true });



        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );
        }
    };


    return (
        <section className="login-section">
            <div className="login-layout">
                <div className="login-brand">
                    <span className="login-logo">Zaika<span>Go</span></span>

                    <p className="login-eyebrow">GOOD FOOD. GOOD MOOD.</p>

                    <h2>Your favourite food, just a few clicks away.</h2>

                    <p className="login-description">
                        Sign in to order your favourite Pakistani,
                        fast-food and Italian dishes.
                    </p>

                    <div className="login-perks">
                        <span>✓ Easy ordering</span>
                        <span>✓ Your cart, saved to your account</span>
                    </div>
                </div>

                <div className="login-card">
                    <div className="login-card-heading">
                        <p className="login-welcome">WELCOME BACK</p>
                        <h1>Sign in</h1>
                        <p>Enter your details to continue to ZaikaGo.</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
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

                        <div className="mb-4">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-control login-input"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                        >
                            Sign in to ZaikaGo <span>→</span>
                        </button>
                    </form>

                    <div className="login-divider">
                        <span>NEW TO ZAIKAGO?</span>
                    </div>

                    <p className="login-register">
                        Don't have an account?{" "}
                        <Link to="/register">Create an account</Link>
                    </p>
                </div>
            </div>
        </section>
    );

}

export default Login;
