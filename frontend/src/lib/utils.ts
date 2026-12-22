import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatSparks(amount: number): string {
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}K`;
  }
  return amount.toString();
}

export function formatPlayTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}ч ${minutes}м`;
  }
  return `${minutes}м`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getPositiveRatingLabel(percent: number): {
  label: string;
  color: string;
} {
  if (percent >= 95) return { label: 'Очень положительные', color: 'text-blue-400' };
  if (percent >= 80) return { label: 'В основном положительные', color: 'text-pf-positive' };
  if (percent >= 60) return { label: 'Смешанные', color: 'text-yellow-400' };
  if (percent >= 40) return { label: 'В основном отрицательные', color: 'text-orange-400' };
  return { label: 'Отрицательные', color: 'text-pf-negative' };
}