import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Select as RadixIzvele } from 'radix-ui';
import { cn } from '@/lib/utils';

export const Izvele = RadixIzvele.Root;
export const IzvelesVertiba = RadixIzvele.Value;

export function IzvelesPoga({
  className,
  children,
  ...parejais
}: React.ComponentProps<typeof RadixIzvele.Trigger>) {
  return (
    <RadixIzvele.Trigger
      className={cn(
        'flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background/70 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...parejais}
    >
      {children}
      <RadixIzvele.Icon asChild>
        <ChevronDown className="h-4 w-4 opacity-60" />
      </RadixIzvele.Icon>
    </RadixIzvele.Trigger>
  );
}

export function IzvelesSaturs({
  className,
  children,
  position = 'popper',
  ...parejais
}: React.ComponentProps<typeof RadixIzvele.Content>) {
  return (
    <RadixIzvele.Portal>
      <RadixIzvele.Content
        position={position}
        className={cn(
          'z-50 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-lg',
          position === 'popper' && 'translate-y-1',
          className,
        )}
        {...parejais}
      >
        <RadixIzvele.Viewport className="p-1">{children}</RadixIzvele.Viewport>
      </RadixIzvele.Content>
    </RadixIzvele.Portal>
  );
}

export function IzvelesElements({
  className,
  children,
  ...parejais
}: React.ComponentProps<typeof RadixIzvele.Item>) {
  return (
    <RadixIzvele.Item
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-md py-1.5 pl-8 pr-3 text-sm outline-none focus:bg-secondary focus:text-secondary-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...parejais}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <RadixIzvele.ItemIndicator>
          <Check className="h-4 w-4" />
        </RadixIzvele.ItemIndicator>
      </span>
      <RadixIzvele.ItemText>{children}</RadixIzvele.ItemText>
    </RadixIzvele.Item>
  );
}
