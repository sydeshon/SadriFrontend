import { Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { ReservationStatus } from '@/types';

interface StatusBadgeProps {
  status: ReservationStatus;
  showIcon?: boolean;
}

export function StatusBadge({ status, showIcon = true }: StatusBadgeProps) {
  const config: Record<
    ReservationStatus,
    { label: string; className: string; icon: React.ReactNode }
  > = {
    available: {
      label: 'آزاد',
      className: 'bg-slate-100 text-slate-500',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    pending: {
      label: 'در انتظار',
      className: 'bg-amber-100 text-amber-700',
      icon: <Loader2 className="w-3.5 h-3.5" />,
    },
    confirmed: {
      label: 'تأیید شده',
      className: 'bg-green-100 text-green-700',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    rejected: {
      label: 'رد شده',
      className: 'bg-red-100 text-red-700',
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
  };

  const { label, className, icon } = config[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${className}`}>
      {showIcon && icon}
      {label}
    </span>
  );
}
