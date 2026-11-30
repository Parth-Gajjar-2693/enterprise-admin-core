import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  pageIndex: number; // 0-based
  pageSize: number;
  totalCount: number;
  onPageChange: (newPageIndex: number) => void;
  onPageSizeChange?: (newPageSize: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export function Pagination({
  pageIndex,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startRecord = totalCount === 0 ? 0 : pageIndex * pageSize + 1;
  const endRecord = Math.min((pageIndex + 1) * pageSize, totalCount);

  const canPrevious = pageIndex > 0;
  const canNext = pageIndex < totalPages - 1;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-4 px-2 py-3 sm:flex-row sm:gap-2',
        className
      )}
    >
      {/* Record Counter */}
      <div className="text-xs text-muted-foreground">
        Showing <span className="font-medium text-foreground">{startRecord}</span> to{' '}
        <span className="font-medium text-foreground">{endRecord}</span> of{' '}
        <span className="font-medium text-foreground">{totalCount}</span> entries
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {/* Page Size Selector */}
        {onPageSizeChange && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Rows per page</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Select rows per page"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Page Status */}
        <div className="text-xs text-muted-foreground">
          Page <span className="font-medium text-foreground">{pageIndex + 1}</span> of{' '}
          <span className="font-medium text-foreground">{totalPages}</span>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-xs"
            onClick={() => onPageChange(0)}
            disabled={!canPrevious}
            aria-label="Go to first page"
          >
            <ChevronsLeft className="size-3.5" />
          </Button>

          <Button
            variant="outline"
            size="icon-xs"
            onClick={() => onPageChange(pageIndex - 1)}
            disabled={!canPrevious}
            aria-label="Go to previous page"
          >
            <ChevronLeft className="size-3.5" />
          </Button>

          <Button
            variant="outline"
            size="icon-xs"
            onClick={() => onPageChange(pageIndex + 1)}
            disabled={!canNext}
            aria-label="Go to next page"
          >
            <ChevronRight className="size-3.5" />
          </Button>

          <Button
            variant="outline"
            size="icon-xs"
            onClick={() => onPageChange(totalPages - 1)}
            disabled={!canNext}
            aria-label="Go to last page"
          >
            <ChevronsRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
