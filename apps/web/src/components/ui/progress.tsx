import * as React from 'react';
import { Progress as RadixProgress } from 'radix-ui';
import { cn } from '@/lib/utils';

export function ProgresaJosla({
  className,
  vertiba = 0,
  ...parejais
}: React.ComponentProps<typeof RadixProgress.Root> & { vertiba?: number }) {
  const proc = Math.min(100, Math.max(0, vertiba));
  return (
    <RadixProgress.Root
      value={proc}
      className={cn('relative h-2.5 w-full overflow-hidden rounded-full bg-secondary', className)}
      {...parejais}
    >
      <RadixProgress.Indicator
        className="h-full w-full flex-1 bg-gradient-to-r from-[#1f48ff] via-[#4910bc] to-[#38b6ff] transition-transform duration-300"
        style={{ transform: `translateX(-${100 - proc}%)` }}
      />
    </RadixProgress.Root>
  );
}
