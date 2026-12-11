import * as React from 'react';
import { X } from 'lucide-react';
import { Dialog as RadixDialogs } from 'radix-ui';
import { cn } from '@/lib/utils';

export const SanuPanelis = RadixDialogs.Root;
export const SanuPanelaPoga = RadixDialogs.Trigger;
export const SanuPanelaAizversana = RadixDialogs.Close;

export function SanuPanelaSaturs({
  className,
  children,
  puse = 'left',
  ...parejais
}: React.ComponentProps<typeof RadixDialogs.Content> & { puse?: 'left' | 'right' }) {
  return (
    <RadixDialogs.Portal>
      <RadixDialogs.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" />
      <RadixDialogs.Content
        className={cn(
          'fixed inset-y-0 z-50 flex w-72 flex-col border-border bg-card p-5 text-card-foreground shadow-xl',
          puse === 'left' ? 'left-0 border-r' : 'right-0 border-l',
          className,
        )}
        {...parejais}
      >
        <RadixDialogs.Title className="sr-only">Navigācija</RadixDialogs.Title>
        {children}
        <RadixDialogs.Close className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
          <X className="h-4 w-4" />
        </RadixDialogs.Close>
      </RadixDialogs.Content>
    </RadixDialogs.Portal>
  );
}
