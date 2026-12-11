import * as React from 'react';
import { Separator as RadixAtdalitajs } from 'radix-ui';
import { cn } from '@/lib/utils';

export function Atdalitajs({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...parejais
}: React.ComponentProps<typeof RadixAtdalitajs.Root>) {
  return (
    <RadixAtdalitajs.Root
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'shrink-0 bg-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className,
      )}
      {...parejais}
    />
  );
}
