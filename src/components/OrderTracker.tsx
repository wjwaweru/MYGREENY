import { Bike, Check, CheckCircle2, ClipboardCheck, Package } from 'lucide-react';

export const ORDER_TRACKING_STEPS = [
  {
    key: 'Order Placed',
    label: 'Order Placed',
    detail: 'Order received and verified',
    icon: ClipboardCheck,
  },
  {
    key: 'Packing',
    label: 'Packing',
    detail: 'Harvest crate sorted & weighed',
    icon: Package,
  },
  {
    key: 'Out for Delivery',
    label: 'Out for Delivery',
    detail: 'Rider en route to your estate',
    icon: Bike,
  },
  {
    key: 'Delivered',
    label: 'Delivered',
    detail: 'Handed over at destination',
    icon: CheckCircle2,
  },
] as const;

export function getOrderStepIndex(status: string): number {
  const normalized = status.trim().toLowerCase();
  if (normalized.includes('delivered')) return 3;
  if (
    normalized.includes('out for delivery') ||
    normalized.includes('en route') ||
    normalized.includes('dispatched')
  ) {
    return 2;
  }
  if (normalized.includes('packing') || normalized.includes('preparing')) {
    return 1;
  }
  return 0;
}

interface OrderTrackerProps {
  orderCode: string;
  status: string;
  deliveryArea: string;
}

export default function OrderTracker({
  orderCode,
  status,
  deliveryArea,
}: OrderTrackerProps) {
  const currentStepIndex = getOrderStepIndex(status);
  const progressPercent = Math.round(
    ((currentStepIndex + 1) / ORDER_TRACKING_STEPS.length) * 100
  );
  const activeStep = ORDER_TRACKING_STEPS[currentStepIndex];

  return (
    <div
      aria-label={`Track order ${orderCode}`}
      className="mt-4 pt-4 border-t border-[#1E1D1A]/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#56483C]">
            Track Order
          </span>
          <span aria-hidden="true" className="text-[#57524A]/50">
            ·
          </span>
          <span className="text-xs font-medium text-[#1E1D1A]">
            {activeStep.detail} ({deliveryArea})
          </span>
        </div>

        <span className="font-mono tabular-nums text-[11px] font-semibold text-[#56483C]">
          Step {currentStepIndex + 1} of {ORDER_TRACKING_STEPS.length} · {progressPercent}%
        </span>
      </div>

      {/* Continuous Linear Progress Bar */}
      <div
        role="progressbar"
        aria-label={`Order ${orderCode} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        aria-valuetext={`${activeStep.label}: ${progressPercent}%`}
        className="w-full h-2 bg-[#DFDBD2] rounded-full overflow-hidden mb-4"
      >
        <div
          className="h-full bg-[#56483C] rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 4-Step Milestone Indicators */}
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ORDER_TRACKING_STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isDoneFinal = isCurrent && currentStepIndex === ORDER_TRACKING_STEPS.length - 1;

          return (
            <li
              key={step.key}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors ${
                isCurrent
                  ? 'bg-[#EBE8E1] border-[#56483C]/35'
                  : isCompleted
                  ? 'bg-[#F3F0EA] border-[#1E1D1A]/10'
                  : 'bg-transparent border-[#1E1D1A]/8 opacity-70'
              }`}
            >
              <span
                className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  isCompleted || isDoneFinal
                    ? 'bg-[#56483C] text-white'
                    : isCurrent
                    ? 'bg-[#56483C] text-white ring-4 ring-[#56483C]/15'
                    : 'bg-[#DFDBD2] text-[#57524A]'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold leading-tight ${
                    isCurrent || isCompleted ? 'text-[#1E1D1A]' : 'text-[#57524A]'
                  }`}
                >
                  {step.label}
                </p>
                <p className="mt-0.5 text-[11px] text-[#57524A] leading-snug">
                  {isCurrent
                    ? 'In progress'
                    : isCompleted
                    ? 'Completed'
                    : 'Pending'}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
