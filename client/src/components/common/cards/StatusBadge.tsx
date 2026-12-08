import { STATUS_BADGE_VARIANT } from "@shared/types/enums";
import { clsx } from "clsx";
import { CheckCircle2, Clock, Eye, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const VARIANT_CLASS: Record<string, string> = {
  pending: "badge-pending",
  approved: "badge-approved",
  rejected: "badge-rejected",
  review: "badge-review",
};

const VARIANT_ICON: Record<string, typeof Clock> = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
  review: Eye,
};

/**
 * Renders a status pill for any enum defined in shared/types/enums.ts.
 * One component, one source of truth — used in Property Management,
 * Document Verification, Applications, Appointments, Payments.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = STATUS_BADGE_VARIANT[status] ?? "pending";
  const Icon = VARIANT_ICON[variant];
  const label = status
    .toLowerCase()
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <span className={clsx(VARIANT_CLASS[variant], "inline-flex items-center gap-1", className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
