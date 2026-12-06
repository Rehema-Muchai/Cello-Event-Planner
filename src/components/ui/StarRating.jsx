import { Star } from 'lucide-react';

export default function StarRating({ value = 0, size = 14, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => onChange && onChange(i)}
          className={interactive ? 'transition-transform hover:scale-125' : 'cursor-default'}
        >
          <Star
            size={size}
            className={
              i <= Math.round(value)
                ? 'fill-gold text-gold dark:text-gold-glow'
                : 'text-charcoal/20 dark:text-cream/20'
            }
          />
        </button>
      ))}
    </div>
  );
}