import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { getPositiveRatingLabel } from '@/lib/utils';

interface ReviewSummaryProps {
  totalReviews: number;
  positivePercent: number;
  positiveReviews: number;
  negativeReviews: number;
}

export function ReviewSummary({
  totalReviews,
  positivePercent,
  positiveReviews,
  negativeReviews,
}: ReviewSummaryProps) {
  const ratingInfo = getPositiveRatingLabel(positivePercent);

  return (
    <div className="steam-card p-5">
      <h3 className="font-semibold mb-3">Отзывы пользователей</h3>

      {totalReviews === 0 ? (
        <p className="text-pf-text-muted text-sm">Пока нет отзывов</p>
      ) : (
        <>
          <p className={`text-lg font-bold ${ratingInfo.color} mb-3`}>
            {ratingInfo.label}
          </p>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 text-pf-positive">
              <ThumbsUp size={14} />
              <span>{positiveReviews}</span>
            </div>
            <div className="flex items-center gap-1 text-pf-negative">
              <ThumbsDown size={14} />
              <span>{negativeReviews}</span>
            </div>
            <span className="text-pf-text-muted">
              {totalReviews} всего
            </span>
          </div>

          {/* Полоса */}
          <div className="h-2 bg-pf-negative rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-pf-positive rounded-full transition-all"
              style={{ width: `${positivePercent}%` }}
            />
          </div>
        </>
      )}
    </div>
  );
}