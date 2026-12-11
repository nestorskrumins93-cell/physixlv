import * as React from 'react';
import { cn } from '@/lib/utils';

export function Tabula({ className, ...parejais }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full border-collapse text-sm', className)} {...parejais} />
    </div>
  );
}

export function TabulasGalva({ className, ...parejais }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('border-b border-border text-left text-muted-foreground', className)} {...parejais} />;
}

export function TabulasKermenis({ className, ...parejais }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-border/60', className)} {...parejais} />;
}

export function TabulasRinda({ className, ...parejais }: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('hover:bg-muted/40', className)} {...parejais} />;
}

export function TabulasTh({ className, ...parejais }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return <th className={cn('px-3 py-2.5 font-semibold', className)} {...parejais} />;
}

export function TabulasTd({ className, ...parejais }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('px-3 py-2.5 align-top', className)} {...parejais} />;
}
