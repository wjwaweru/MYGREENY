import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { CartItem, OrderConfirmation, UserProfile } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user: UserProfile | null;
  sessionToken: string | null;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  onOrderSuccess: () => void;
}

const KENYA_PHONE_PATTERN = /^(?:\+?254|0)(?:7|1)\d{8}$/;

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  user,
  sessionToken,
  onUpdateQty,
  onRemoveItem,
  onOrderSuccess,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'M-Pesa on Delivery' | 'Cash on Delivery'>(
    'M-Pesa on Delivery'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.full_name);
      setCustomerPhone((prev) => prev || user.phone);
      setDeliveryArea((prev) => prev || user.neighborhood);
    }
  }, [user]);

  if (!isOpen) return null;

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalKes = items.reduce(
    (sum, item) => sum + item.product.price_kes * item.quantity,
    0
  );
  const taxRate = 0.16;
  const taxKes = Math.round(subtotalKes * taxRate);
  const freeDeliveryThreshold = 1000;
  const deliveryFeeKes = items.length === 0 || subtotalKes >= freeDeliveryThreshold ? 0 : 120;
  const totalKes = subtotalKes + taxKes + deliveryFeeKes;
  const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotalKes);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError('Please enter recipient full name.');
      return;
    }
    if (!KENYA_PHONE_PATTERN.test(customerPhone.replace(/\s+/g, ''))) {
      setError('Enter a valid Kenyan mobile number (e.g. 0712345678).');
      return;
    }
    if (deliveryArea.trim().length < 2) {
      setError('Please enter your estate and apartment/gate landmark.');
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (sessionToken) {
        headers.Authorization = `Bearer ${sessionToken}`;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.replace(/\s+/g, ''),
          delivery_area: deliveryArea.trim(),
          payment_method: paymentMethod,
          items: items.map((item) => ({
            product_id: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Checkout failed.');
        return;
      }

      setConfirmation(data.order);
      onOrderSuccess();
    } catch {
      setError('Network error while submitting order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmation(null);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping basket and checkout"
      className="fixed inset-0 z-50 flex justify-end bg-[#162019]/55 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#F7F5EF] h-full flex flex-col border-l border-[#1A241E]/12 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#FDFCF9] border-b border-[#1A241E]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#3A5A40]" />
            <h2 className="font-display text-lg font-semibold text-[#1A241E]">
              Harvest Basket
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close basket drawer"
            className="p-2 rounded-lg text-[#4E5D52] hover:text-[#1A241E] hover:bg-[#EDE9DF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmation ? (
            <div className="bg-[#FDFCF9] border border-[#3A5A40]/25 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#3A5A40]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div>
                  <p className="font-mono text-xs font-semibold">
                    Order #{confirmation.order_code}
                  </p>
                  <p className="text-sm font-semibold text-[#1A241E]">
                    {confirmation.status}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#4E5D52] leading-relaxed">
                {confirmation.payment_method === 'M-Pesa on Delivery'
                  ? 'Your neighborhood rider will share our Till / Paybill details upon arrival at your doorstep.'
                  : 'Please have cash ready for your neighborhood rider upon doorstep delivery.'}
              </p>

              <div className="pt-3 border-t border-[#1A241E]/10 space-y-2 text-xs">
                {confirmation.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-2">
                    <span className="text-[#1A241E]">
                      {item.quantity}× {item.name}
                    </span>
                    <span className="font-mono tabular-nums text-[#1A241E]">
                      KES {(item.quantity * item.unitPriceKes).toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#1A241E]/10 space-y-1 text-[#4E5D52]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#1A241E]">
                      KES {confirmation.subtotal_kes.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>VAT (16%)</span>
                    <span className="font-mono tabular-nums text-[#1A241E]">
                      KES {confirmation.tax_kes.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums text-[#1A241E]">
                      {confirmation.delivery_fee_kes === 0
                        ? 'FREE'
                        : `KES ${confirmation.delivery_fee_kes.toLocaleString()}`}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#1A241E]/10 flex justify-between font-semibold text-sm text-[#1A241E]">
                  <span>Total Due ({confirmation.payment_method})</span>
                  <span className="font-mono tabular-nums">
                    KES {confirmation.total_kes.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#3A5A40] hover:bg-[#2C4631] rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-semibold text-[#1A241E]">
                Your basket is empty
              </p>
              <p className="mt-1.5 text-sm text-[#4E5D52]">
                Add fresh greens, avocados, or tomatoes from the catalog to begin checkout.
              </p>
            </div>
          ) : (
            <>
              {/* Free Delivery Progress */}
              <div className="p-3.5 bg-[#EDE9DF] rounded-xl text-xs text-[#1A241E]">
                {amountToFreeDelivery === 0 ? (
                  <p className="font-medium text-[#3A5A40]">
                    Your basket qualifies for free Kilimani &amp; Kileleshwa delivery.
                  </p>
                ) : (
                  <p>
                    Add{' '}
                    <span className="font-mono font-semibold">
                      KES {amountToFreeDelivery.toLocaleString()}
                    </span>{' '}
                    more for free neighborhood delivery (standard rider fee KES 120).
                  </p>
                )}
              </div>

              {/* Line Items */}
              <div className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-3.5 bg-[#FDFCF9] border border-[#1A241E]/10 rounded-xl flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1A241E] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#4E5D52] font-mono tabular-nums">
                        KES {product.price_kes.toLocaleString()} · {product.unit_label}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center border border-[#1A241E]/15 rounded-lg">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          className="p-1.5 text-[#1A241E] hover:bg-[#EDE9DF] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 font-mono tabular-nums text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          className="p-1.5 text-[#1A241E] hover:bg-[#EDE9DF] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-1.5 text-[#4E5D52] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery & Payment Preference Form */}
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3.5 pt-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4E5D52]">
                  Delivery &amp; Payment Preference
                </h3>

                {error && (
                  <p className="p-2.5 text-xs text-[#991B1B] bg-[#B91C1C]/8 border border-[#B91C1C]/20 rounded-lg">
                    {error}
                  </p>
                )}

                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Recipient Full Name"
                  aria-label="Recipient Full Name"
                  className="w-full px-3.5 py-2 text-sm bg-[#FDFCF9] border border-[#1A241E]/15 rounded-lg focus:outline-none focus:border-[#3A5A40]"
                />

                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone Number (e.g. 0712345678)"
                  aria-label="Phone Number"
                  className="w-full px-3.5 py-2 text-sm bg-[#FDFCF9] border border-[#1A241E]/15 rounded-lg focus:outline-none focus:border-[#3A5A40]"
                />

                <input
                  type="text"
                  value={deliveryArea}
                  onChange={(e) => setDeliveryArea(e.target.value)}
                  placeholder="Estate & Landmark (e.g. Kilimani, Rose Ave)"
                  aria-label="Delivery Estate and Landmark"
                  className="w-full px-3.5 py-2 text-sm bg-[#FDFCF9] border border-[#1A241E]/15 rounded-lg focus:outline-none focus:border-[#3A5A40]"
                />

                <div className="grid grid-cols-2 gap-2">
                  {(['M-Pesa on Delivery', 'Cash on Delivery'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#3A5A40]/12 border-[#3A5A40] text-[#3A5A40]'
                          : 'bg-[#FDFCF9] border-[#1A241E]/15 text-[#4E5D52]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </form>
            </>
          )}
        </div>

        {!confirmation && items.length > 0 && (
          <div className="p-6 bg-[#FDFCF9] border-t border-[#1A241E]/10 space-y-4">
            <section aria-label="Order summary" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A241E]">
                  Order Summary
                </h3>
                <span className="font-mono tabular-nums text-[11px] text-[#4E5D52]">
                  {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="p-3.5 bg-[#F7F5EF] border border-[#1A241E]/10 rounded-xl space-y-1.5 text-xs text-[#4E5D52]">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-mono tabular-nums text-[#1A241E]">
                    KES {subtotalKes.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (16% VAT)</span>
                  <span className="font-mono tabular-nums text-[#1A241E]">
                    KES {taxKes.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee (Free ≥ KES 1,000)</span>
                  <span
                    className={`font-mono tabular-nums font-medium ${
                      deliveryFeeKes === 0 ? 'text-[#3A5A40]' : 'text-[#1A241E]'
                    }`}
                  >
                    {deliveryFeeKes === 0 ? 'FREE' : `KES ${deliveryFeeKes.toLocaleString()}`}
                  </span>
                </div>
                <div className="pt-2 mt-1 border-t border-[#1A241E]/10 flex justify-between text-sm font-semibold text-[#1A241E]">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums">
                    KES {totalKes.toLocaleString()}
                  </span>
                </div>
              </div>
            </section>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#3A5A40] hover:bg-[#2C4631] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Placing Order...'
                : `Confirm Order · KES ${totalKes.toLocaleString()}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
