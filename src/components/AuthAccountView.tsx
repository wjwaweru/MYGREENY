import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LogOut,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
  UserPlus,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { OrderRecord, PageView, UserProfile } from '../types';
import OrderTracker, { getOrderStepIndex } from './OrderTracker';

interface AuthAccountViewProps {
  user: UserProfile | null;
  orders: OrderRecord[];
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onLogout: () => void;
  onNavigate: (page: PageView) => void;
  onRefreshOrders?: () => Promise<void> | void;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  neighborhood?: string;
  password?: string;
  confirmPassword?: string;
  consent?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KENYA_PHONE_PATTERN = /^(?:\+?254|0)(?:7|1)\d{8}$/;

export default function AuthAccountView({
  user,
  orders,
  onAuthSuccess,
  onLogout,
  onNavigate,
  onRefreshOrders,
}: AuthAccountViewProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [submitting, setSubmitting] = useState(false);
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<number, boolean>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Registration form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Login form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});

  const validateRegister = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name cannot be blank (minimum 2 characters).';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address (e.g. wanjiku@example.co.ke).';
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!KENYA_PHONE_PATTERN.test(cleanPhone)) {
      nextErrors.phone = 'Enter a valid Kenyan mobile number (e.g. 0712345678).';
    }
    if (neighborhood.trim().length < 2) {
      nextErrors.neighborhood = 'Specify your delivery estate (e.g. Kilimani, Kileleshwa).';
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!consentChecked) {
      nextErrors.consent =
        'Confirm consent to process your delivery profile under the Data Protection Act.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateLogin = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {};
    if (!EMAIL_PATTERN.test(loginEmail.trim())) {
      nextErrors.email = 'Please enter a valid registered email address.';
    }
    if (!loginPassword.trim()) {
      nextErrors.password = 'Password cannot be blank.';
    }
    setLoginErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessBanner(null);

    if (!validateRegister()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.replace(/\s+/g, ''),
          neighborhood: neighborhood.trim(),
          password,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setServerError(data.error || 'Registration failed.');
        return;
      }

      setSuccessBanner(
        `Welcome to Mama Mboga Digital, ${data.user.full_name}! You have earned 50 welcome Mboga Points.`
      );
      onAuthSuccess(data.token, data.user);
    } catch {
      setServerError('Network error while connecting to registration service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessBanner(null);

    if (!validateLogin()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim().toLowerCase(),
          password: loginPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setServerError(data.error || 'Invalid credentials.');
        return;
      }
      onAuthSuccess(data.token, data.user);
    } catch {
      setServerError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefreshOrders = async () => {
    if (!onRefreshOrders || refreshingOrders) return;
    setRefreshingOrders(true);
    try {
      await onRefreshOrders();
    } finally {
      setRefreshingOrders(false);
    }
  };

  const toggleCompletedTracker = (orderId: number) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  // Authenticated Account Dashboard View
  if (user) {
    const activeOrders = orders.filter((order) => getOrderStepIndex(order.status) < 3);
    const completedOrders = orders.filter((order) => getOrderStepIndex(order.status) === 3);

    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {successBanner && (
          <div className="mb-6 p-4 rounded-xl bg-[#56483C]/10 border border-[#56483C]/20 flex items-start gap-3 text-sm text-[#1E1D1A]">
            <CheckCircle2 className="w-5 h-5 text-[#56483C] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">{successBanner}</p>
            </div>
          </div>
        )}

        <div className="bg-[#FBF9F5] border border-[#1E1D1A]/12 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#56483C]">
              Customer Profile Active
            </p>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1E1D1A]">
              {user.full_name}
            </h1>
            <p className="mt-1 text-sm text-[#57524A]">
              {user.email} · {user.phone} · {user.neighborhood}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2.5 bg-[#DFDBD2] rounded-xl text-right">
              <p className="text-[11px] uppercase tracking-wider text-[#57524A]">
                Mboga CRM Points
              </p>
              <p className="font-mono tabular-nums text-lg font-semibold text-[#56483C]">
                {user.loyalty_points} pts
              </p>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E1D1A] bg-[#DFDBD2] hover:bg-[#D2CDC3] rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Active Orders — Live Track Order Section */}
        <div className="mt-8 bg-[#FBF9F5] border border-[#1E1D1A]/12 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1E1D1A]/10">
            <div className="flex items-center gap-2.5">
              <Truck className="w-5 h-5 text-[#56483C]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1E1D1A]">
                  Active Orders · Track Order
                </h2>
                <p className="text-xs text-[#57524A]">
                  Real-time fulfillment stage from harvest crate packing to doorstep drop-off
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {onRefreshOrders && (
                <button
                  type="button"
                  onClick={() => void handleRefreshOrders()}
                  disabled={refreshingOrders}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E1D1A] bg-[#DFDBD2] hover:bg-[#D2CDC3] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshingOrders ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{refreshingOrders ? 'Refreshing...' : 'Refresh Status'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="text-xs font-semibold text-[#56483C] hover:underline cursor-pointer"
              >
                Place New Produce Order →
              </button>
            </div>
          </div>

          {activeOrders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-[#1E1D1A]">
                No active orders in transit right now
              </p>
              <p className="mt-1 text-xs text-[#57524A]">
                When you place a produce basket, its live 4-step tracking progress bar appears
                here.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {activeOrders.map((order) => (
                <article
                  key={order.id}
                  className="p-5 rounded-xl bg-[#F6F3EC] border border-[#1E1D1A]/12"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#1E1D1A]">
                        <span className="font-mono">{order.order_code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#56483C]/12 text-[#56483C]">
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#57524A]">
                        {order.delivery_area} · {order.payment_method} · {order.created_at}
                      </p>
                      <p className="mt-1.5 text-xs text-[#1E1D1A]">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.product_name}`)
                          .join(', ')}
                      </p>
                    </div>

                    <p className="font-mono tabular-nums text-base font-semibold text-[#1E1D1A] shrink-0">
                      KES {order.total_kes.toLocaleString()}
                    </p>
                  </div>

                  <OrderTracker
                    orderCode={order.order_code}
                    status={order.status}
                    deliveryArea={order.delivery_area}
                  />
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Past / Completed Order History Section */}
        <div className="mt-6 bg-[#FBF9F5] border border-[#1E1D1A]/12 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1E1D1A]/10">
            <div className="flex items-center gap-2.5">
              <Package className="w-5 h-5 text-[#56483C]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#1E1D1A]">
                Completed Order History
              </h2>
            </div>
            <span className="font-mono tabular-nums text-xs text-[#57524A]">
              {completedOrders.length} delivered
            </span>
          </div>

          {completedOrders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[#57524A]">
                {orders.length === 0
                  ? 'You have not placed any orders yet. Browse the catalog to schedule a fresh produce delivery.'
                  : 'Your completed deliveries will be archived here once delivered.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1E1D1A]/10">
              {completedOrders.map((order) => {
                const isExpanded = Boolean(expandedOrderIds[order.id]);
                return (
                  <div key={order.id} className="py-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1D1A]">
                          <span className="font-mono">{order.order_code}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#56483C]">{order.status}</span>
                        </div>
                        <p className="mt-1 text-xs text-[#57524A]">
                          {order.delivery_area} · {order.payment_method} · {order.created_at}
                        </p>
                        <p className="mt-1.5 text-xs text-[#1E1D1A]">
                          {order.items
                            .map((i) => `${i.quantity}× ${i.product_name}`)
                            .join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <p className="font-mono tabular-nums text-base font-semibold text-[#1E1D1A]">
                          KES {order.total_kes.toLocaleString()}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleCompletedTracker(order.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#56483C] bg-[#DFDBD2] hover:bg-[#D2CDC3] rounded-lg transition-colors cursor-pointer"
                        >
                          <span>Track Order</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <OrderTracker
                        orderCode={order.order_code}
                        status={order.status}
                        deliveryArea={order.delivery_area}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Unauthenticated Registration & Login View
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Explanatory Column */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#56483C]">
              Customer Account &amp; Rewards
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#1E1D1A] leading-tight">
              Register once for 90-minute neighborhood deliveries
            </h1>
            <p className="mt-3 text-sm text-[#57524A] leading-relaxed">
              Save your delivery estate and M-Pesa number for faster checkout, track your live
              deliveries, and earn Mboga Loyalty Points on every basket.
            </p>
          </div>

          <div className="p-5 bg-[#DFDBD2] border border-[#1E1D1A]/10 rounded-xl space-y-3 text-xs text-[#57524A]">
            <div className="flex items-center gap-2 text-[#1E1D1A] font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#56483C]" />
              <span>Account Privacy &amp; Protection</span>
            </div>
            <p>
              • Your account credentials are encrypted and never shared with delivery riders.
            </p>
            <p>
              • Receive 50 welcome Mboga Points upon creating your neighborhood profile.
            </p>
            <p>
              • View past produce orders and reorder staples in seconds.
            </p>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 bg-[#FBF9F5] border border-[#1E1D1A]/12 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#1E1D1A]/10">
            <div className="flex items-center gap-1 p-1 bg-[#DFDBD2] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setServerError(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#FBF9F5] text-[#1E1D1A] shadow-xs'
                    : 'text-[#57524A] hover:text-[#1E1D1A]'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setServerError(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#FBF9F5] text-[#1E1D1A] shadow-xs'
                    : 'text-[#57524A] hover:text-[#1E1D1A]'
                }`}
              >
                Sign In
              </button>
            </div>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-lg bg-[#B91C1C]/8 border border-[#B91C1C]/25 flex items-start gap-2.5 text-xs text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {mode === 'register' ? (
            <form onSubmit={handleRegisterSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Amina Wanjiku"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                      errors.fullName
                        ? 'border-[#B91C1C]'
                        : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                  >
                    M-Pesa Mobile Number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0712345678"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                      errors.phone
                        ? 'border-[#B91C1C]'
                        : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="amina@example.co.ke"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                      errors.email
                        ? 'border-[#B91C1C]'
                        : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-neighborhood"
                    className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                  >
                    Delivery Estate / Landmark
                  </label>
                  <input
                    id="reg-neighborhood"
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Kilimani, Yaya Centre"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                      errors.neighborhood
                        ? 'border-[#B91C1C]'
                        : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                    }`}
                  />
                  {errors.neighborhood && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.neighborhood}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                  >
                    Password (min 8 characters)
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                      errors.password
                        ? 'border-[#B91C1C]'
                        : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                    }`}
                  />
                  {errors.password && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                      errors.confirmPassword
                        ? 'border-[#B91C1C]'
                        : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                    }`}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#57524A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 rounded border-[#1E1D1A]/30 accent-[#56483C] focus:ring-[#56483C]"
                  />
                  <span>
                    I consent to Mama Mboga Digital processing my delivery address and phone
                    number strictly for order fulfillment in compliance with the Kenya Data
                    Protection Act (2019).
                  </span>
                </label>
                {errors.consent && (
                  <p className="mt-1 text-xs text-[#B91C1C]">{errors.consent}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-white bg-[#56483C] hover:bg-[#3F342B] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                >
                  Registered Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="wanjiku@mamamboga.ke"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                    loginErrors.email
                      ? 'border-[#B91C1C]'
                      : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                  }`}
                />
                {loginErrors.email && (
                  <p className="mt-1 text-xs text-[#B91C1C]">{loginErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#1E1D1A] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#F3F0EA] text-[#1E1D1A] placeholder:text-[#57524A]/65 focus:outline-none ${
                    loginErrors.password
                      ? 'border-[#B91C1C]'
                      : 'border-[#1E1D1A]/15 focus:border-[#56483C]'
                  }`}
                />
                {loginErrors.password && (
                  <p className="mt-1 text-xs text-[#B91C1C]">{loginErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#56483C] hover:bg-[#3F342B] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
