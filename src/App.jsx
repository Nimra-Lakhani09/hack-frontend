import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/shared/Landing';
import PublicTrack from './pages/shared/PublicTrack';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import CustomerDashboard from './pages/customer/Dashboard';
import ProviderDashboard from './pages/provider/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import Services from './pages/customer/Services';
import ServiceDetails from './pages/customer/ServiceDetails';
import Booking from './pages/customer/Booking';
import Bookings from './pages/shared/Bookings';
import BookingTracking from './pages/shared/BookingTracking';
import Receipt from './pages/shared/Receipt';
import Wallet from './pages/shared/Wallet';
import Transactions from './pages/shared/Transactions';
import Notifications from './pages/shared/Notifications';
import Reviews from './pages/shared/Reviews';
import Settings from './pages/shared/Settings';
import ProviderApply from './pages/provider/Apply';
import Availability from './pages/provider/Availability';
import AdminProviders from './pages/admin/Providers';
import AdminCustomers from './pages/admin/Customers';
import Reports from './pages/admin/Reports';

import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

function KeepSearchRedirect({ to }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search}`} replace />;
}

function RoleDashboard() {
  const { user } = useAuth();
  return { customer: <CustomerDashboard />, provider: <ProviderDashboard />, admin: <AdminDashboard /> }[user.role];
}

export default function App() {
  const only = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/track/:trackingNumber" element={<PublicTrack />} />

      {/* Agar koi direct /services khole toh /app/services par bhej de */}
    <Route path="/services" element={<KeepSearchRedirect to="/app/services" />} />

      <Route path="/app" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<RoleDashboard />} />
        {/* Yahan "/appservices" ko wapas "services" kar diya hai */}
        <Route path="services" element={only(['customer'], <Services />)} />
        <Route path="services/:id" element={only(['customer'], <ServiceDetails />)} />
        <Route path="book/:serviceId" element={only(['customer'], <Booking />)} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="bookings/:id" element={<BookingTracking />} />
        <Route path="receipt/:id" element={<Receipt />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="settings" element={<Settings />} />
        <Route path="provider/apply" element={only(['provider'], <ProviderApply />)} />
        <Route path="provider/availability" element={only(['provider'], <Availability />)} />
        <Route path="admin/providers" element={only(['admin'], <AdminProviders />)} />
        <Route path="admin/customers" element={only(['admin'], <AdminCustomers />)} />
        <Route path="reports" element={only(['admin'], <Reports />)} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}