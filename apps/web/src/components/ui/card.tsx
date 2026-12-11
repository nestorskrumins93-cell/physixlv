import * as React from 'react';
import { cn } from '@/lib/utils';

export function Karta({ className, ...parejais }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card/90 text-card-foreground shadow-sm backdrop-blur-sm',
        className,
      )}
      {...parejais}
    />
  );
}

export function KartasGalva({ className, ...parejais }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5 p-5', className)} {...parejais} />;
}

export function KartasVirsraksts({ className, ...parejais }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-bold tracking-tight', className)} {...parejais} />;
}

export function KartasApraksts({ className, ...parejais }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...parejais} />;
}

export function KartasSaturs({ className, ...parejais }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pt-0', className)} {...parejais} />;
}
