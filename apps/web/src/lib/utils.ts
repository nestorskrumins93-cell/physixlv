import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...klases: ClassValue[]) {
  return twMerge(clsx(klases));
}
