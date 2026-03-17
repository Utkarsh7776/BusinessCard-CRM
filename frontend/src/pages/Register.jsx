import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/refactorq-logo-560dcc15.png";

const API = `${import.meta.env.VITE_API_URL || "/api"}/auth`;

export default function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (password !== confirm) {
            return setError("Passwords do not match.");
        }
        if (password.length < 6) {
            return setError("Password must be at least 6 characters.");
        }

        setLoading(true);
        try {
            const res = await fetch(`${API}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Registration failed.");
                return;
            }

            setSuccess("Account created! Redirecting to login...");
            setTimeout(() => navigate("/login"), 1500);
        } catch (err) {
            setError("Network error. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.blob1} />
            <div style={styles.blob2} />

            <div style={styles.card}>
                <div style={styles.logoWrap}>
                    <img src={logo} alt="BusinessCard CRM" style={styles.logo} />
                </div>

                <p style={styles.subtitle}>Create your CRM account</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Email</label>
                        <input
                            type="email"
                            required
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            required
                            placeholder="Min. 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Confirm Password</label>
                        <input
                            type="password"
                            required
                            placeholder="Repeat your password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    {error && <div style={styles.error}>{error}</div>}
                    {success && <div style={styles.successBox}>{success}</div>}

                    <button type="submit" disabled={loading} style={styles.btn}>
                        {loading ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p style={styles.hint}>
                    Already have an account?{" "}
                    <Link to="/login" style={styles.link}>Login</Link>
                </p>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', sans-serif",
    },
    blob1: {
        position: "absolute",
        width: 400,
        height: 400,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.08)",
        top: -100,
        right: -100,
    },
    blob2: {
        position: "absolute",
        width: 300,
        height: 300,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.06)",
        bottom: -80,
        left: -80,
    },
    card: {
        background: "rgba(255,255,255,0.97)",
        borderRadius: 20,
        padding: "40px 36px",
        width: "100%",
        maxWidth: 420,
        boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
        position: "relative",
        zIndex: 1,
    },
    logoWrap: {
        display: "flex",
        justifyContent: "center",
        marginBottom: 8,
    },
    logo: {
        height: 44,
        objectFit: "contain",
    },
    subtitle: {
        textAlign: "center",
        color: "#64748b",
        fontSize: 14,
        marginBottom: 28,
        marginTop: 4,
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: 18,
    },
    fieldGroup: {
        display: "flex",
        flexDirection: "column",
        gap: 6,
    },
    label: {
        fontSize: 13,
        fontWeight: 600,
        color: "#374151",
    },
    input: {
        padding: "11px 14px",
        borderRadius: 10,
        border: "1.5px solid #e2e8f0",
        fontSize: 14,
        color: "#1e293b",
        outline: "none",
        transition: "border-color 0.2s",
        background: "#f8fafc",
    },
    error: {
        background: "#fef2f2",
        border: "1px solid #fecaca",
        color: "#dc2626",
        borderRadius: 8,
        padding: "10px 14px",
        fontSize: 13,
    },
    successBox: {
        background: "#f0fdf4",
        border: "1px solid #86efac",
        color: "#16a34a",
        borderRadius: 8,
        padding: "10px 14px",
        fontSize: 13,
    },
    btn: {
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "#fff",
        border: "none",
        borderRadius: 10,
        padding: "13px",
        fontSize: 15,
        fontWeight: 700,
        cursor: "pointer",
        marginTop: 4,
        transition: "opacity 0.2s",
        letterSpacing: 0.3,
    },
    hint: {
        textAlign: "center",
        marginTop: 20,
        fontSize: 12,
        color: "#94a3b8",
    },
    link: {
        color: "#667eea",
        fontWeight: 600,
        textDecoration: "none",
    },
};
