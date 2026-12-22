'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RankBadge } from '@/components/profile/RankBadge';
import { RoleBadge } from '@/components/profile/RoleBadge';
import { UserRole } from '@/types';
import { ThumbsUp, ThumbsDown, Trash2, Search, MessageSquare } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

interface AdminReview {
  id: string;
  isPositive: boolean;
  content: string;
  createdAt: string;
  user: { id: string; username: string; rank: string; role: string };
  game: { id: string; title: string; slug: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => { loadReviews(); }, [page]);

  const loadReviews = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getReviews({ page, limit: 30 });
      setReviews(data.reviews);
      setTotal(data.total);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await adminAPI.deleteReview(id);
      toast.success('Отзыв удалён');
      setReviews(prev => prev.filter(r => r.id !== id));
      setTotal(prev => prev - 1);
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Ошибка');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black flex items-center gap-3">
          <MessageSquare size={28} className="text-pf-accent-light" />
          Модерация отзывов
        </h1>
        <p className="text-pf-text-muted mt-1">Всего отзывов: {total}</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="steam-card p-4 h-24 animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="steam-card p-12 text-center">
          <MessageSquare size={40} className="text-pf-text-muted mx-auto mb-3" />
          <p className="text-pf-text-muted">Отзывов нет</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="steam-card p-4">
              <div className="flex items-start gap-4">
                {/* Иконка тональности */}
                <div className={`p-2 rounded-lg flex-shrink-0 mt-0.5 ${
                  review.isPositive ? 'bg-green-500/15 text-pf-positive' : 'bg-red-500/15 text-pf-negative'
                }`}>
                  {review.isPositive
                    ? <ThumbsUp size={16} />
                    : <ThumbsDown size={16} />
                  }
                </div>

                <div className="flex-1 min-w-0">
                  {/* Мета */}
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-medium text-sm">{review.user.username}</span>
                    <RankBadge rank={review.user.rank} size="sm" showIcon={false} />
                    {review.user.role !== 'USER' && (
                      <RoleBadge role={review.user.role as UserRole} size="sm" showIcon={false} />
                    )}
                    <span className="text-pf-text-muted text-xs">→</span>
                    <span className="text-pf-accent-light text-sm font-medium">
                      {review.game.title}
                    </span>
                    <span className="text-xs text-pf-text-muted ml-auto">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  {/* Текст */}
                  <p className="text-sm text-pf-text-secondary leading-relaxed line-clamp-3">
                    {review.content}
                  </p>
                </div>

                {/* Удалить */}
                <button
                  onClick={() => handleDelete(review.id)}
                  disabled={deletingId === review.id}
                  className="p-2 rounded-lg hover:bg-red-500/15 text-pf-text-muted hover:text-pf-negative transition-colors flex-shrink-0"
                  title="Удалить отзыв"
                >
                  {deletingId === review.id ? (
                    <div className="w-4 h-4 border-2 border-pf-negative/50 border-t-pf-negative rounded-full animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Пагинация */}
      {total > 30 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            Назад
          </Button>
          <span className="text-sm text-pf-text-muted">
            {page} / {Math.ceil(total / 30)}
          </span>
          <Button variant="secondary" size="sm" disabled={page >= Math.ceil(total / 30)} onClick={() => setPage(p => p + 1)}>
            Далее
          </Button>
        </div>
      )}
    </div>
  );
}