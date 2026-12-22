import { UserRole } from '@prisma/client';

export const FULL_ACCESS_ROLES: UserRole[] = [
  UserRole.PREMIUM,
  UserRole.TESTER,
  UserRole.MODERATOR,
  UserRole.DEVELOPER,
];

export const CAN_DELETE_REVIEWS: UserRole[] = [
  UserRole.MODERATOR,
  UserRole.DEVELOPER,
];

export const ADMIN_ROLES: UserRole[] = [
  UserRole.DEVELOPER,
];

// Роли, которые могут заходить в панель управления
export const PANEL_ROLES: UserRole[] = [
  UserRole.MODERATOR,
  UserRole.DEVELOPER,
];

// Роли, которым разрешён перевод Sparks вне зависимости от ранга
export const TRANSFER_ALLOWED_ROLES: UserRole[] = [
  UserRole.PREMIUM,
  UserRole.TESTER,
  UserRole.MODERATOR,
  UserRole.DEVELOPER,
];

// Роли, которым разрешовано писать отзывы вне зависимости от ранга
export const REVIEW_ALLOWED_ROLES: UserRole[] = [
  UserRole.PREMIUM,
  UserRole.TESTER,
  UserRole.MODERATOR,
  UserRole.DEVELOPER,
];

export function hasFullAccess(role: UserRole, isPremium: boolean): boolean {
  return isPremium || FULL_ACCESS_ROLES.includes(role);
}

export function canDeleteReviews(role: UserRole): boolean {
  return CAN_DELETE_REVIEWS.includes(role);
}

export function isAdmin(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function canAccessPanel(role: UserRole): boolean {
  return PANEL_ROLES.includes(role);
}

export function isBanned(role: UserRole): boolean {
  return role === UserRole.BANNED;
}

export function canTransferByRole(role: UserRole): boolean {
  return TRANSFER_ALLOWED_ROLES.includes(role);
}

export function canReviewByRole(role: UserRole): boolean {
  return REVIEW_ALLOWED_ROLES.includes(role);
}

export const ROLE_META: Record<UserRole, {
  label: string;
  color: string;
  bgColor: string;
  icon: string;
}> = {
  USER:      { label: 'Игрок',        color: 'text-gray-400',   bgColor: 'bg-gray-500/15',   icon: '👤' },
  PREMIUM:   { label: 'Premium',      color: 'text-amber-300',  bgColor: 'bg-amber-500/20',  icon: '⭐' },
  TESTER:    { label: 'Тестировщик',  color: 'text-green-300',  bgColor: 'bg-green-500/20',  icon: '🧪' },
  MODERATOR: { label: 'Модератор',    color: 'text-blue-300',   bgColor: 'bg-blue-500/20',   icon: '🛡️' },
  DEVELOPER: { label: 'Разработчик',  color: 'text-purple-300', bgColor: 'bg-purple-500/20', icon: '⚙️' },
  BANNED:    { label: 'Заблокирован', color: 'text-red-400',    bgColor: 'bg-red-500/15',    icon: '🚫' },
};