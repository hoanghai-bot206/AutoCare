
import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

// Components
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Services from "./pages/Services";
import Booking from "./pages/Booking";
import Vehicles from "./pages/Vehicles";
import MyBookings from "./pages/MyBookings";
import MyPayments from "./pages/MyPayments";
import MyReviews from "./pages/MyReviews";
import PublicReviews from "./pages/PublicReviews";
import Profile from "./pages/Profile";
import About from "./pages/About";
import VehiclesModel from "./pages/VehiclesModel";
import Notifications from "./pages/notifications/Notifications";

// Customer
import CustomerDashboard from "./pages/customer/Dashboard";

// Admin
import AdminDashboard from "./pages/admin/Dashboard";
import ManageBookings from "./pages/admin/ManageBookings";
import ManagePayments from "./pages/admin/ManagePayments";
import ManageServices from "./pages/admin/ManageServices";
import ManageVehicles from "./pages/admin/ManageVehicles";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageReviews from "./pages/admin/ManageReviews";

// Layout chính
function MainLayout() {
    return (
        <div className="main-layout">
            <Header />
            <Navbar />

            <main className="main-content">
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Trang công khai - không cần đăng nhập */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/reviews" element={<PublicReviews />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/vehiclesModel" element={<VehiclesModel />} />
                </Route>

                {/* Trang dành riêng cho Customer */}
                <Route
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} />
                    }
                >
                    <Route element={<MainLayout />}>

                        <Route
                            path="/customer/dashboard"
                            element={<CustomerDashboard />}
                        />

                        <Route
                            path="/customer/booking"
                            element={<Booking />}
                        />

                        <Route
                            path="/customer/bookings"
                            element={<MyBookings />}
                        />

                        <Route
                            path="/customer/payments"
                            element={<MyPayments />}
                        />

                        <Route
                            path="/customer/vehicles"
                            element={<Vehicles />}
                        />

                        <Route
                            path="/customer/reviews"
                            element={<MyReviews />}
                        />

                        <Route
                            path="/customer/profile"
                            element={<Profile />}
                        />

                    </Route>
                </Route>

                {/* Trang dành riêng cho Admin */}
                <Route
                    element={
                        <ProtectedRoute allowedRoles={["admin"]} />
                    }
                >
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />

                    <Route path="/admin/bookings" element={<ManageBookings />} />

                    <Route path="/admin/payments" element={<ManagePayments />} />

                    <Route path="/admin/users" element={<ManageUsers />} />

                    <Route path="/admin/services" element={<ManageServices />} />

                    <Route path="/admin/vehicles" element={<ManageVehicles />} />

                    <Route path="/admin/reviews" element={<ManageReviews />} />

                </Route>

                {/* Trang thông báo dành cho Admin và Customer */}
                <Route
                    element={
                        <ProtectedRoute allowedRoles={["admin", "customer"]} />
                    }
                >
                    <Route
                        element={<MainLayout />}
                    >
                        <Route
                            path="/notifications"
                            element={<Notifications />}
                        />
                    </Route>
                </Route>

                {/* Đăng nhập và đăng ký */}
                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                {/* Trang không tồn tại */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
