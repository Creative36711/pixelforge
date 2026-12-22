export type UserRole = 'USER' | 'PREMIUM' | 'TESTER' | 'MODERATOR' | 'DEVELOPER' | 'BANNED';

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

export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  sparks: number;
  rating: number;
  rank: string;
  role: UserRole;
  isPremium: boolean;
  premiumUntil: string | null;
  lastDailyBonus: string | null;
  createdAt: string;
  discordId: string | null;
  discordUsername: string | null;
  discordAvatar: string | null;
  nextRank: {
    name: string;
    requiredRating: number;
    remaining: number;
  } | null;
  gamesCompleted: number;
  reviewsCount: number;
  librarySize: number;
  dailyBonus: {
    amount: number;
    canClaim: boolean;
    nextBonusTime: string | null;
  };
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  description: string;
  shortDesc: string;
  price: number;
  coverUrl: string;
  screenshots: string[];
  youtubeVideoId?: string | null;
  genre: Genre;
  tags: string[];
  avgRating: number;
  totalReviews: number;
  totalPlays: number;
  isActive: boolean;
  isEarlyAccess: boolean;
  isFree: boolean;
  // ❌ gameUrl удалён — не используется
  avgPlayTime: number;
  version: string;
  createdAt: string;
  updatedAt: string;
  positiveReviews?: number;
  negativeReviews?: number;
  positivePercent?: number;
  patches?: GamePatch[];
}

export interface GamePatch {
  id: string;
  version: string;
  title: string;
  content: string;
  createdAt: string;
}

// ✅ 20 жанров
export type Genre =
  | 'PLATFORMER' | 'PUZZLE'   | 'SHOOTER'       | 'RPG'          | 'RUNNER'
  | 'STEALTH'    | 'ADVENTURE' | 'STRATEGY'      | 'HORROR'       | 'ARCADE'
  | 'FIGHTING'   | 'SIMULATION'| 'SPORTS'        | 'RACING'       | 'SURVIVAL'
  | 'SANDBOX'    | 'METROIDVANIA' | 'ROGUELIKE'  | 'TOWER_DEFENSE'| 'VISUAL_NOVEL';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Review {
  id: string;
  userId: string;
  gameId: string;
  isPositive: boolean;
  content: string;
  createdAt: string;
  user: {
    username: string;
    avatarUrl: string | null;
    rank: string;
    role: UserRole;
  };
}

export interface GameResult {
  id: string;
  completionPercent: number;
  bonusRating: number;
  sparksEarned: number;
  playTimeSeconds: number;
  completedAt: string;
  game: { title: string; slug: string; coverUrl: string };
}

export interface Transaction {
  id: string;
  type: 'GAME_REWARD' | 'GAME_PURCHASE' | 'REAL_PURCHASE' | 'PREMIUM_PURCHASE' | 'SPARKS_TRANSFER' | 'ADMIN_ADJUSTMENT';
  amount: number;
  description: string;
  createdAt: string;
}

export interface UserGame {
  id: string;
  purchasedAt: string;
  expiresAt: string | null;
  game: Game;
}

export interface GamesResponse {
  games: Game[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ✅ 20 жанров с русскими названиями
export const GENRE_LABELS: Record<Genre, string> = {
  // Оригинальные
  PLATFORMER:    'Платформер',
  PUZZLE:        'Головоломка',
  SHOOTER:       'Шутер',
  RPG:           'RPG',
  RUNNER:        'Раннер',
  STEALTH:       'Стелс',
  ADVENTURE:     'Приключение',
  STRATEGY:      'Стратегия',
  HORROR:        'Хоррор',
  ARCADE:        'Аркада',
  // Новые
  FIGHTING:      'Файтинг',
  SIMULATION:    'Симулятор',
  SPORTS:        'Спорт',
  RACING:        'Гонки',
  SURVIVAL:      'Выживание',
  SANDBOX:       'Песочница',
  METROIDVANIA:  'Метроидвания',
  ROGUELIKE:     'Рогалик',
  TOWER_DEFENSE: 'Башенная защита',
  VISUAL_NOVEL:  'Визуальная новелла',
};

export const GENRE_BY_LABEL: Record<string, Genre> = {
  'Платформер':        'PLATFORMER',
  'Головоломка':       'PUZZLE',
  'Шутер':             'SHOOTER',
  'RPG':               'RPG',
  'Раннер':            'RUNNER',
  'Стелс':             'STEALTH',
  'Приключение':       'ADVENTURE',
  'Стратегия':         'STRATEGY',
  'Хоррор':            'HORROR',
  'Аркада':            'ARCADE',
  'Файтинг':           'FIGHTING',
  'Симулятор':         'SIMULATION',
  'Спорт':             'SPORTS',
  'Гонки':             'RACING',
  'Выживание':         'SURVIVAL',
  'Песочница':         'SANDBOX',
  'Метроидвания':      'METROIDVANIA',
  'Рогалик':           'ROGUELIKE',
  'Башенная защита':   'TOWER_DEFENSE',
  'Визуальная новелла':'VISUAL_NOVEL',
};

export const RANK_COLORS: Record<string, string> = {
  'Новичок': 'text-gray-400', 'Игрок': 'text-slate-300', 'Казуал': 'text-green-400',
  'Азартный': 'text-teal-400', 'Скилловый': 'text-cyan-400', 'Знаток': 'text-sky-400',
  'Геймер': 'text-blue-400', 'Профи': 'text-indigo-400', 'Мастер': 'text-violet-400',
  'Ветеран': 'text-purple-400', 'Лидер': 'text-fuchsia-400', 'Гроссмейстер': 'text-pink-400',
  'Эксперт': 'text-rose-400', 'Спец': 'text-red-400', 'Элита': 'text-orange-400',
  'Чемпион': 'text-amber-400', 'Триумфатор': 'text-yellow-400', 'Титан': 'text-lime-400',
  'Кумир': 'text-emerald-300', 'Легенда': 'text-amber-300',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: 'Лёгкая', MEDIUM: 'Средняя', HARD: 'Сложная',
};