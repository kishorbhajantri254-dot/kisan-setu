import { Navigate } from 'react-router-dom';
import { ShieldCheck, MapPin, Sprout, Briefcase, UserCheck } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { useI18n } from '../lib/i18n.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import FarmerDashboard from '../components/dashboard/FarmerDashboard.jsx';
import BuyerDashboard from '../components/dashboard/BuyerDashboard.jsx';
import AdminDashboard from '../components/dashboard/AdminDashboard.jsx';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const { districtName } = useI18n();

  if (loading) return <LoadingScreen full />;
  if (!user) return <Navigate to="/login" replace />;

  const roleMeta = {
    farmer: { label: 'Farmer Account', icon: Sprout, badge: 'bg-sprout-soft text-sprout' },
    buyer: { label: 'Buyer / Trader Account', icon: Briefcase, badge: 'bg-harvest-soft text-harvest-ink' },
    admin: { label: 'Administrator Desk', icon: ShieldCheck, badge: 'bg-field-soft text-field' },
  }[user.role];

  const RoleIcon = roleMeta.icon;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Welcome banner */}
      <div className="field-hero-bg rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-field/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-harvest-light mb-2">
            <RoleIcon className="w-3.5 h-3.5" />
            {roleMeta.label}
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Namaskar, {user.fullName}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/80 mt-2">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-4 h-4 text-harvest-light" />
              {districtName(user.district)}
            </span>
            {user.businessName && <span>• {user.businessName}</span>}
            {user.verified && (
              <span className="inline-flex items-center gap-1 text-harvest-light font-semibold">
                <UserCheck className="w-4 h-4" /> Verified
              </span>
            )}
          </div>
        </div>
      </div>

      {user.role === 'farmer' && <FarmerDashboard />}
      {user.role === 'buyer' && <BuyerDashboard />}
      {user.role === 'admin' && <AdminDashboard />}
    </div>
  );
}
