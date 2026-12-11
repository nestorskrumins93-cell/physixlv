import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

export const pogasVarianti = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer select-none',
  {
    variants: {
      variants: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:opacity-90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:opacity-90',
        outline: 'border border-border bg-card/80 text-foreground hover:bg-secondary/70',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-secondary/60 text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      izmers: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-lg px-6',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variants: 'default',
      izmers: 'default',
    },
  },
);

export interface PogaProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof pogasVarianti> {
  kaBerns?: boolean;
}

export function Poga({ className, variants, izmers, kaBerns = false, ...parejais }: PogaProps) {
  const Komponents = kaBerns ? Slot.Root : 'button';
  return (
    <Komponents
      className={cn(pogasVarianti({ variants, izmers, className }))}
      {...parejais}
    />
  );
}
