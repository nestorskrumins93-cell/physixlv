import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const nozimesVarianti = cva(
  'inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variants: {
        default: 'border-transparent bg-[#1f48ff]/15 text-[#1f48ff] dark:text-[#38b6ff]',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        good: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-500 dark:text-emerald-400',
        bad: 'border-destructive/30 bg-destructive/15 text-destructive',
        pro: 'border-[#8f1eae]/45 bg-gradient-to-r from-[#1f48ff]/20 via-[#4910bc]/20 to-[#8f1eae]/25 text-[#4910bc] dark:text-[#38b6ff]',
      },
    },
    defaultVariants: {
      variants: 'default',
    },
  },
);

export interface NozimeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof nozimesVarianti> {}

export function Nozime({ className, variants, ...parejais }: NozimeProps) {
  return <span className={cn(nozimesVarianti({ variants, className }))} {...parejais} />;
}
