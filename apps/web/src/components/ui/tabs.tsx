import * as React from 'react';
import { Tabs as RadixCilnes } from 'radix-ui';
import { cn } from '@/lib/utils';

export const Cilnes = RadixCilnes.Root;

export function CilnuSaraksts({
  className,
  ...parejais
}: React.ComponentProps<typeof RadixCilnes.List>) {
  return (
    <RadixCilnes.List
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/70 p-1 text-muted-foreground',
        className,
      )}
      {...parejais}
    />
  );
}

export function CilnesPoga({
  className,
  ...parejais
}: React.ComponentProps<typeof RadixCilnes.Trigger>) {
  return (
    <RadixCilnes.Trigger
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm',
        className,
      )}
      {...parejais}
    />
  );
}

export function CilnesSaturs({
  className,
  ...parejais
}: React.ComponentProps<typeof RadixCilnes.Content>) {
  return <RadixCilnes.Content className={cn('mt-3 outline-none', className)} {...parejais} />;
}
