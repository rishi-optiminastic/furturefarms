import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  stars: 1 | 2 | 3 | 4 | 5;
  className?: string;
  size?: number;
}

export function StarRating({ stars, className, size = 14 }: StarRatingProps) {
  return (
    <div className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${stars} of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={size}
          className={cn(i < stars ? "fill-amber-400 text-amber-500" : "fill-transparent text-muted-foreground/40")}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}
