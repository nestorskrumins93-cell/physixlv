import * as React from 'react';
import { Slider as RadixSlidnis } from 'radix-ui';
import { cn } from '@/lib/utils';

export function Slidnis({
  className,
  ...parejais
}: React.ComponentProps<typeof RadixSlidnis.Root>) {
  return (
    <RadixSlidnis.Root
      className={cn('relative flex w-full touch-none select-none items-center py-2', className)}
      {...parejais}
    >
      <RadixSlidnis.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary">
        <RadixSlidnis.Range className="absolute h-full bg-primary" />
      </RadixSlidnis.Track>
      <RadixSlidnis.Thumb className="block h-5 w-5 rounded-full border-2 border-primary bg-background shadow transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
    </RadixSlidnis.Root>
  );
}
