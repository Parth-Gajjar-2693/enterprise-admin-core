import { cn } from '@/lib/utils';

export function SkeletonItem({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-muted', className)}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <SkeletonItem className="h-4 w-28" />
        <SkeletonItem className="size-8 rounded-lg" />
      </div>
      <SkeletonItem className="h-8 w-20" />
      <SkeletonItem className="h-3.5 w-36" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <SkeletonItem className="h-5 w-40" />
        <SkeletonItem className="h-8 w-24 rounded-lg" />
      </div>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-2">
          <SkeletonItem className="size-8 rounded-full" />
          <SkeletonItem className="h-4 flex-1" />
          <SkeletonItem className="h-4 w-28" />
          <SkeletonItem className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
