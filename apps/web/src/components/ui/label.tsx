import * as React from 'react';
import { Label as RadixEtikete } from 'radix-ui';
import { cn } from '@/lib/utils';

export function Etikete({
  className,
  ...parejais
}: React.ComponentProps<typeof RadixEtikete.Root>) {
  return (
    <RadixEtikete.Root
      className={cn('text-sm font-medium leading-none text-foreground peer-disabled:opacity-70', className)}
      {...parejais}
    />
  );
}
