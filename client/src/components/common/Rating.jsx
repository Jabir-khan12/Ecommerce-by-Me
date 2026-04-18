import { HiStar } from 'react-icons/hi';
import { clsx } from 'clsx';

const Rating = ({ value, onChange, max = 5, size = 'md', readOnly = false, showValue = false }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  return (
    <div className="flex items-center gap-1">
      {[...Array(max)].map((_, index) => {
        const starValue = index + 1;
        return (
          <button
            key={index}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(starValue)}
            className={clsx(
              'transition-colors',
              readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
            )}
          >
            <HiStar
              className={clsx(
                sizes[size],
                starValue <= value
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-secondary-300'
              )}
            />
          </button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-sm text-secondary-600">
          ({value?.toFixed(1) || '0.0'})
        </span>
      )}
    </div>
  );
};

export default Rating;
