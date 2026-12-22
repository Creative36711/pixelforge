'use client';

import { useState } from 'react';
import { ThumbsUp, ThumbsDown, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { reviewsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface ReviewFormProps {
  gameSlug: string;
  onReviewSubmitted: () => void;
}

export function ReviewForm({ gameSlug, onReviewSubmitted }: ReviewFormProps) {
  const [isPositive, setIsPositive] = useState<boolean | null>(null);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (isPositive === null) {
      toast.error('Выберите оценку: 👍 или 👎');
      return;
    }
    if (content.length < 10) {
      toast.error('Минимум 10 символов');
      return;
    }

    setIsLoading(true);
    try {
      await reviewsAPI.create({
        gameSlug,
        isPositive,
        content,
      });
      toast.success('Отзыв отправлен!');
      setContent('');
      setIsPositive(null);
      onReviewSubmitted();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Ошибка отправки';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = isPositive !== null && content.length >= 10;

  return (
    <div className="steam-card p-5">
      <h3 className="font-semibold mb-4">Оставить отзыв</h3>

      {/* Оценка */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-sm text-pf-text-secondary">Ваша оценка:</span>
        <button
          onClick={() => setIsPositive(true)}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-lg border transition-all',
            isPositive === true
              ? 'bg-green-500/20 border-green-500/50 text-pf-positive'
              : 'border-pf-border hover:border-pf-border-light text-pf-text-muted',
          )}
        >
          <ThumbsUp size={16} />
          Рекомендую
        </button>
        <button
          onClick={() => setIsPositive(false)}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-lg border transition-all',
            isPositive === false
              ? 'bg-red-500/20 border-red-500/50 text-pf-negative'
              : 'border-pf-border hover:border-pf-border-light text-pf-text-muted',
          )}
        >
          <ThumbsDown size={16} />
          Не рекомендую
        </button>
      </div>

      {/* Текст */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Расскажите о своём опыте... (минимум 10 символов)"
        rows={4}
        maxLength={1000}
        className="steam-input resize-none mb-4"
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs text-pf-text-muted">
            {content.length}/1000 символов
          </span>
          {!canSubmit && (
            <span className="text-xs text-pf-text-muted">
              {isPositive === null && '← выберите оценку'}
              {isPositive !== null && content.length < 10 && `← ещё ${10 - content.length} симв.`}
            </span>
          )}
        </div>
        <Button
          onClick={handleSubmit}
          isLoading={isLoading}
          disabled={!canSubmit}
          className="gap-2"
        >
          <Send size={14} />
          Отправить
        </Button>
      </div>
    </div>
  );
}