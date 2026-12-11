import * as React from 'react';
import { X } from 'lucide-react';
import { Dialog as RadixDialogs } from 'radix-ui';
import { cn } from '@/lib/utils';

export const Dialogs = RadixDialogs.Root;
export const DialogaPoga = RadixDialogs.Trigger;
export const DialogaAizversana = RadixDialogs.Close;

export function DialogaSaturs({
  className,
  children,
  ...parejais
}: React.ComponentProps<typeof RadixDialogs.Content>) {
  return (
    <RadixDialogs.Portal>
      <RadixDialogs.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" />
      <RadixDialogs.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xl',
          className,
        )}
        {...parejais}
      >
        {children}
        <RadixDialogs.Close className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">
          <X className="h-4 w-4" />
        </RadixDialogs.Close>
      </RadixDialogs.Content>
    </RadixDialogs.Portal>
  );
}

export function DialogaVirsraksts({
  className,
  ...parejais
}: React.ComponentProps<typeof RadixDialogs.Title>) {
  return <RadixDialogs.Title className={cn('text-lg font-bold', className)} {...parejais} />;
}
