import * as React from 'react';
import { AlertCircle, Inbox, ShieldAlert } from 'lucide-react';
import { Button } from './button';
import { Badge } from './badge';
import { cn } from '@/lib/utils';

export function PageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">{title}</h1>
          {badge}
        </div>
        {description && <p className="mt-0.5 text-sm text-[#64748B]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  meta,
  trend,
  tone = 'neutral',
  icon,
}: {
  label: string;
  value: string | number;
  meta?: string;
  trend?: string;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'critical';
  icon?: React.ReactNode;
}) {
  const toneColor = {
    neutral: 'text-[#111827]',
    accent: 'text-[#2563EB]',
    success: 'text-[#16A34A]',
    warning: 'text-[#D97706]',
    critical: 'text-[#DC2626]',
  }[tone];

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#64748B]">{label}</span>
        {icon && <span className="text-[#64748B]">{icon}</span>}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className={cn('text-2xl font-semibold tracking-tight', toneColor)}>{value}</span>
        {trend && <span className="text-xs font-medium text-[#64748B]">{trend}</span>}
      </div>
      {meta && <p className="mt-1 text-xs text-[#64748B]">{meta}</p>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E5E7EB] bg-white px-6 py-10 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F8FAFC] text-[#64748B]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[#111827]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[#64748B]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({
  title = 'Unable to load section',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
        <div>
          <p className="text-sm font-medium text-[#991B1B]">{title}</p>
          <p className="text-xs text-[#B91C1C]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-5" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-3.5 w-1/4 animate-pulse rounded bg-[#E5E7EB]" />
          <div className="h-3.5 w-2/4 animate-pulse rounded bg-[#F1F5F9]" />
          <div className="h-3.5 w-1/4 animate-pulse rounded bg-[#E5E7EB]" />
        </div>
      ))}
    </div>
  );
}

export function SecurityBoundaryNotice({
  scopeLabel,
}: {
  scopeLabel: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#64748B]">
      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
      <span>
        Permission boundary active: <strong className="font-medium text-[#111827]">{scopeLabel}</strong>
      </span>
      <Badge variant="warning" className="ml-auto">
        DEMO ONLY
      </Badge>
    </div>
  );
}
