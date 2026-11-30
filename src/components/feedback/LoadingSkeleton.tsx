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

export function FormSkeleton() {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <SkeletonItem className="h-5 w-48 mb-2" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <SkeletonItem className="h-3.5 w-24" />
          <SkeletonItem className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <SkeletonItem className="h-3.5 w-24" />
          <SkeletonItem className="h-9 w-full" />
        </div>
      </div>
      <div className="space-y-2">
        <SkeletonItem className="h-3.5 w-32" />
        <SkeletonItem className="h-24 w-full" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <SkeletonItem className="h-8 w-20" />
        <SkeletonItem className="h-8 w-24" />
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-3">
        <SkeletonItem className="size-12 rounded-full" />
        <div className="space-y-1.5 flex-1">
          <SkeletonItem className="h-4 w-40" />
          <SkeletonItem className="h-3 w-60" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
        <SkeletonItem className="h-16 rounded-lg" />
        <SkeletonItem className="h-16 rounded-lg" />
        <SkeletonItem className="h-16 rounded-lg" />
      </div>
    </div>
  );
}
