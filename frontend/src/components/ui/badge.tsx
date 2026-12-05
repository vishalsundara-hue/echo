import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 tracking-tight transition-colors',
  {
    variants: {
      variant: {
        neutral: 'border-[#E5E7EB] bg-[#F8FAFC] text-[#475569]',
        accent: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
        indigo: 'border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA]',
        success: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
        warning: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
        critical: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
