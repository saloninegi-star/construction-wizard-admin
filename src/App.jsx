import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import Landing from './pages/auth/Landing.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import Courses from './pages/admin/Courses.jsx';
import Webinars from './pages/admin/Webinars.jsx';
import Classes from './pages/admin/Classes.jsx';
import Products from './pages/admin/Products.jsx';
import Categories from './pages/admin/Categories.jsx';
import Payments from './pages/admin/Payments.jsx';
import Withdrawals from './pages/admin/Withdrawals.jsx';
import Users from './pages/admin/Users.jsx';
import MentorApplications from './pages/admin/MentorApplications.jsx';
import BlockedCountries from './pages/admin/BlockedCountries.jsx';
import NotificationCatalog from './pages/admin/NotificationCatalog.jsx';
import AuditLogs from './pages/admin/AuditLogs.jsx';
import Settings from './pages/admin/Settings.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="courses" element={<Courses />} />
        <Route path="webinars" element={<Webinars />} />
        <Route path="classes" element={<Classes />} />
        <Route path="products" element={<Products />} />
        <Route path="categories" element={<Categories />} />
        <Route path="payments" element={<Payments />} />
        <Route path="withdrawals" element={<Withdrawals />} />
        <Route path="users" element={<Users />} />
        <Route path="mentor-applications" element={<MentorApplications />} />
        <Route path="blocked-countries" element={<BlockedCountries />} />
        <Route path="notification-catalog" element={<NotificationCatalog />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
