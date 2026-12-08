
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    useNavigate
} from "react-router-dom";

import { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/v1";

function getToken() {
    return localStorage.getItem("token");
}

// HOME PAGE
function Home() {
    return (
        <div className="page">
            <h1>Welcome to SwiftParcel</h1>
            <p>Fast, Safe and Reliable Courier Services.</p>
            <Link to="/book" className="btn">Book a Parcel</Link>
            <br />
            <Link to="/login" className="btn">Login / Register</Link>
        </div>
    );
}

// LOGIN AND REGISTER
function Login() {
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("Please wait...");

        try {
            if (isRegister) {
                await axios.post(`${API}/auth/register`, form);

                setMessage("Registration successful! Please login.");
                setIsRegister(false);
                setForm({
                    name: "",
                    email: form.email,
                    password: ""
                });
            } else {
                const response = await axios.post(`${API}/auth/login`, {
                    email: form.email,
                    password: form.password
                });

                localStorage.setItem("token", response.data.token);

                if (response.data.user) {
                    localStorage.setItem(
                        "user",
                        JSON.stringify(response.data.user)
                    );
                }

                navigate("/book");
            }
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Something went wrong."
            );
        }
    };

    return (
        <div className="page">
            <form className="booking-form" onSubmit={handleSubmit}>
                <h1>{isRegister ? "Create Account" : "Welcome Back"}</h1>

                {isRegister && (
                    <input
                        placeholder="Your Name"
                        value={form.name}
                        onChange={e => setForm({
                            ...form,
                            name: e.target.value
                        })}
                        required
                    />
                )}

                <input
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={e => setForm({
                        ...form,
                        email: e.target.value
                    })}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    minLength="6"
                    value={form.password}
                    onChange={e => setForm({
                        ...form,
                        password: e.target.value
                    })}
                    required
                />

                <button className="btn" type="submit">
                    {isRegister ? "Register" : "Login"}
                </button>

                <p>{message}</p>

                <button
                    className="btn"
                    type="button"
                    onClick={() => {
                        setIsRegister(!isRegister);
                        setMessage("");
                    }}
                >
                    {isRegister ? "Already Registered? Login" : "Create Account"}
                </button>
            </form>
        </div>
    );
}

// BOOK PARCEL
function BookParcel() {
    const [form, setForm] = useState({
        senderName: "",
        senderPhone: "",
        senderAddress: "",
        receiverName: "",
        receiverPhone: "",
        receiverAddress: "",
        weightKg: "",
        deliveryType: "standard"
    });

    const [completedParcel, setCompletedParcel] = useState(null);
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const price = form.weightKg
        ? Math.round(
            (50 + 20 * Number(form.weightKg)) *
            (form.deliveryType === "express" ? 1.5 : 1)
        )
        : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = getToken();

        if (!token) {
            setMessage("Please login before booking.");
            return;
        }

        try {
            setMessage("Processing your booking...");

            const response = await axios.post(
                `${API}/parcels`,
                form,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setCompletedParcel(response.data.parcel);
            setMessage("");

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Booking failed."
            );
        }
    };

    // BOOKING COMPLETION SCREEN
    if (completedParcel) {
        return (
            <div className="page">
                <div className="booking-form success-card">
                    <div className="success-icon">✓</div>

                    <h1>Booking Completed!</h1>

                    <p>Your parcel has been booked successfully.</p>

                    <div className="price-box">
                        <h3>Tracking ID</h3>
                        <h2>{completedParcel.trackingId}</h2>
                    </div>

                    <h3>Delivery Details</h3>
                    <p>Receiver: {completedParcel.receiverName}</p>
                    <p>Weight: {completedParcel.weightKg} KG</p>
                    <p>Delivery: {completedParcel.deliveryType}</p>
                    <p>Amount: ₹{completedParcel.charge}</p>
                    <p>Status: {completedParcel.status}</p>

                    <Link to="/my-parcels" className="btn">
                        View My Parcels
                    </Link>

                    <button
                        className="btn"
                        onClick={() => {
                            setCompletedParcel(null);
                            setForm({
                                senderName: "",
                                senderPhone: "",
                                senderAddress: "",
                                receiverName: "",
                                receiverPhone: "",
                                receiverAddress: "",
                                weightKg: "",
                                deliveryType: "standard"
                            });
                        }}
                    >
                        Book Another Parcel
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <h1>Book Your Parcel</h1>
            <p>Enter your parcel details below.</p>

            <form className="booking-form" onSubmit={handleSubmit}>
                <h2>Sender Details</h2>

                <input name="senderName" placeholder="Sender Name"
                    value={form.senderName} onChange={handleChange} required />

                <input name="senderPhone" placeholder="Sender Phone"
                    value={form.senderPhone} onChange={handleChange} required />

                <textarea name="senderAddress" placeholder="Sender Address"
                    value={form.senderAddress} onChange={handleChange} required />

                <h2>Receiver Details</h2>

                <input name="receiverName" placeholder="Receiver Name"
                    value={form.receiverName} onChange={handleChange} required />

                <input name="receiverPhone" placeholder="Receiver Phone"
                    value={form.receiverPhone} onChange={handleChange} required />

                <textarea name="receiverAddress" placeholder="Receiver Address"
                    value={form.receiverAddress} onChange={handleChange} required />

                <h2>Parcel Details</h2>

                <input
                    type="number"
                    name="weightKg"
                    placeholder="Weight in KG"
                    min="0.1"
                    step="0.1"
                    value={form.weightKg}
                    onChange={handleChange}
                    required
                />

                <select name="deliveryType" value={form.deliveryType}
                    onChange={handleChange}>
                    <option value="standard">Standard Delivery</option>
                    <option value="express">Express Delivery</option>
                </select>

                <div className="price-box">
                    <h3>Estimated Price: ₹{price}</h3>
                </div>

                <button type="submit" className="btn">
                    Confirm Booking
                </button>

                <p>{message}</p>
            </form>
        </div>
    );
}

// MY PARCELS
function MyParcels() {
    const [parcels, setParcels] = useState([]);
    const [message, setMessage] = useState("");

    const loadParcels = async () => {
        try {
            const response = await axios.get(`${API}/parcels/my`, {
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            setParcels(response.data.parcels || []);
            setMessage("");
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to load parcels.");
        }
    };

    return (
        <div className="page">
            <h1>My Parcels</h1>

            <button className="btn" onClick={loadParcels}>
                Load My Parcels
            </button>

            <p>{message}</p>

            {parcels.map(parcel => (
                <div className="booking-form" key={parcel._id}>
                    <h2>{parcel.trackingId}</h2>
                    <p>Receiver: {parcel.receiverName}</p>
                    <p>Amount: ₹{parcel.charge}</p>
                    <p>Status: {parcel.status}</p>
                </div>
            ))}
        </div>
    );
}

// AGENT DASHBOARD
function AgentDashboard() {
    const [parcels, setParcels] = useState([]);
    const [message, setMessage] = useState("");

    const loadParcels = async () => {
        try {
            const response = await axios.get(`${API}/parcels/agent`, {
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            setParcels(response.data.parcels || []);
            setMessage("");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load parcels. Check agent login and backend."
            );
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.patch(
                `${API}/parcels/${id}/status`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${getToken()}`
                    }
                }
            );

            setMessage("Parcel status updated successfully!");
            loadParcels();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Status update failed."
            );
        }
    };

    return (
        <div className="page">
            <h1>Agent Dashboard</h1>
            <p>Manage parcel deliveries and update their status.</p>

            <button className="btn" onClick={loadParcels}>
                Load All Parcels
            </button>

            <p>{message}</p>

            {parcels.map(parcel => (
                <div className="booking-form" key={parcel._id}>
                    <h2>{parcel.trackingId}</h2>
                    <p>Receiver: {parcel.receiverName}</p>
                    <p>Address: {parcel.receiverAddress}</p>
                    <p>Current Status: {parcel.status}</p>

                    <select
                        defaultValue={parcel.status}
                        onChange={e => updateStatus(parcel._id, e.target.value)}
                    >
                        <option value="Booked" disabled>Booked</option>
                        <option value="Picked Up">Picked Up</option>
                        <option value="In Transit">In Transit</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                    </select>
                </div>
            ))}
        </div>
    );
}

// MAIN APP
function App() {
    return (
        <BrowserRouter>
            <nav className="navbar">
                <h2>SwiftParcel</h2>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/book">Book Parcel</Link>
                    <Link to="/my-parcels">My Parcels</Link>
                    <Link to="/agent">Agent</Link>
                    <Link to="/login">Login / Register</Link>
                </div>
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/book" element={<BookParcel />} />
                <Route path="/my-parcels" element={<MyParcels />} />
                <Route path="/agent" element={<AgentDashboard />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
