import React, { useState, useMemo } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, Inbox } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { SearchInput } from "@/components/forms/SearchInput";
import { AdvancedFilters, type FilterField } from "./AdvancedFilters";
import { Pagination } from "./Pagination";
import { ColumnVisibility, type ColumnItem } from "./ColumnVisibility";
import { BulkActions, type BulkActionItem } from "./BulkActions";
import { EmptyState } from "@/components/feedback/EmptyState";
import { TableSkeleton } from "@/components/feedback/LoadingSkeleton";
import { cn } from "@/lib/utils";

export type SortDirection = "asc" | "desc" | null;

export interface SortState {
  columnId: string;
  direction: SortDirection;
}

export interface DataTableColumn<TData> {
  id: string;
  header: string | React.ReactNode;
  accessorKey?: keyof TData;
  accessorFn?: (row: TData) => React.ReactNode;
  cell?: (info: { row: TData; value: any; index: number }) => React.ReactNode;
  sortable?: boolean;
  canHide?: boolean;
  defaultVisible?: boolean;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<TData> {
  data: TData[];
  columns: DataTableColumn<TData>[];
  getRowId?: (row: TData, index: number) => string;
  isLoading?: boolean;

  // Search & Filter
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (query: string) => void;
  filters?: FilterField[];
  filterValues?: Record<string, string>;
  onFilterChange?: (fieldId: string, value: string) => void;
  onFilterReset?: () => void;

  // Pagination
  paginated?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];

  // Selection & Bulk Actions
  enableRowSelection?: boolean;
  onSelectionChange?: (selectedRows: TData[], selectedIds: string[]) => void;
  bulkActions?: BulkActionItem[];

  // Empty State
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;

  // Layout & Styling
  className?: string;
  toolbarRightSlot?: React.ReactNode;
}

export function DataTable<TData extends Record<string, any>>({
  data,
  columns,
  getRowId = (row, idx) =>
    row.id !== undefined ? String(row.id) : String(idx),
  isLoading = false,

  searchable = true,
  searchPlaceholder = "Search records...",
  onSearchChange,
  filters,
  filterValues,
  onFilterChange,
  onFilterReset,

  paginated = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],

  enableRowSelection = false,
  onSelectionChange,
  bulkActions = [],

  emptyTitle = "No records found",
  emptyDescription = "There are no items to display matching the current criteria.",
  emptyAction,

  className,
  toolbarRightSlot,
}: DataTableProps<TData>) {
  // Search state (internal fallback if not external)
  const [internalSearch, setInternalSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortState, setSortState] = useState<SortState>({
    columnId: "",
    direction: null,
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Column Visibility State
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(() => {
    const hidden = new Set<string>();
    columns.forEach((col) => {
      if (col.defaultVisible === false) {
        hidden.add(col.id);
      }
    });
    return hidden;
  });

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenColumns.has(col.id)),
    [columns, hiddenColumns],
  );

  const columnItems: ColumnItem[] = useMemo(
    () =>
      columns.map((col) => ({
        id: col.id,
        label: typeof col.header === "string" ? col.header : col.id,
        isVisible: !hiddenColumns.has(col.id),
        canHide: col.canHide !== false,
      })),
    [columns, hiddenColumns],
  );

  const toggleColumnVisibility = (columnId: string, isVisible: boolean) => {
    setHiddenColumns((prev) => {
      const next = new Set(prev);
      if (isVisible) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return next;
    });
  };

  // Search filter
  const handleSearch = (query: string) => {
    setInternalSearch(query);
    setPageIndex(0);
    onSearchChange?.(query);
  };

  // Filtered and Sorted Data
  const filteredData = useMemo(() => {
    if (!internalSearch.trim()) return data;
    const query = internalSearch.toLowerCase();

    return data.filter((row) =>
      columns.some((col) => {
        let value: any;
        if (col.accessorKey) {
          value = row[col.accessorKey];
        } else if (col.accessorFn) {
          value = col.accessorFn(row);
        }
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(query);
      }),
    );
  }, [data, internalSearch, columns]);

  const sortedData = useMemo(() => {
  if (!sortState.columnId || !sortState.direction) return filteredData;

  const col = columns.find((c) => c.id === sortState.columnId);
  if (!col) return filteredData;

  return [...filteredData].sort((a, b) => {
    const aVal = col.accessorKey ? a[col.accessorKey] : col.accessorFn?.(a);
    const bVal = col.accessorKey ? b[col.accessorKey] : col.accessorFn?.(b);

    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    const compare = aVal < bVal ? -1 : 1;

    return sortState.direction === 'asc' ? compare : -compare;
  });
}, [filteredData, sortState, columns]);

  // Paginated Data
  const displayedData = useMemo(() => {
    if (!paginated) return sortedData;
    const start = pageIndex * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, paginated, pageIndex, pageSize]);

  // Sort toggle handler
  const handleSort = (columnId: string) => {
    setSortState((prev) => {
      if (prev.columnId !== columnId) {
        return { columnId, direction: "asc" };
      }
      if (prev.direction === "asc") {
        return { columnId, direction: "desc" };
      }
      return { columnId: "", direction: null };
    });
  };

  // Row Selection Handlers
  const handleSelectAll = (checked: boolean) => {
    const nextSelected = new Set(selectedIds);
    displayedData.forEach((row, idx) => {
      const id = getRowId(row, idx);
      if (checked) {
        nextSelected.add(id);
      } else {
        nextSelected.delete(id);
      }
    });
    setSelectedIds(nextSelected);

    if (onSelectionChange) {
      const selectedRecords = data.filter((row, idx) =>
        nextSelected.has(getRowId(row, idx)),
      );
      onSelectionChange(selectedRecords, Array.from(nextSelected));
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const nextSelected = new Set(selectedIds);

    if (checked) {
      nextSelected.add(id);
    } else {
      nextSelected.delete(id);
    }

    setSelectedIds(nextSelected);

    if (onSelectionChange) {
      const selectedRecords = data.filter((r, idx) =>
        nextSelected.has(getRowId(r, idx)),
      );

      onSelectionChange(selectedRecords, Array.from(nextSelected));
    }
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    onSelectionChange?.([], []);
  };

  const isAllDisplayedSelected =
    displayedData.length > 0 &&
    displayedData.every((row, idx) => selectedIds.has(getRowId(row, idx)));

  const isSomeDisplayedSelected =
    displayedData.some((row, idx) => selectedIds.has(getRowId(row, idx))) &&
    !isAllDisplayedSelected;

  return (
    <div className={cn("space-y-4 w-full", className)}>
      {/* Table Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {searchable && (
            <SearchInput
              placeholder={searchPlaceholder}
              onSearch={handleSearch}
              className="w-full sm:w-72"
            />
          )}

          {filters && filterValues && onFilterChange && onFilterReset && (
            <AdvancedFilters
              fields={filters}
              values={filterValues}
              onChange={onFilterChange}
              onReset={onFilterReset}
            />
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <ColumnVisibility
            columns={columnItems}
            onToggle={toggleColumnVisibility}
          />
          {toolbarRightSlot}
        </div>
      </div>

      {/* Bulk Actions Notification Bar */}
      {enableRowSelection && selectedIds.size > 0 && (
        <BulkActions
          selectedCount={selectedIds.size}
          totalCount={sortedData.length}
          onClearSelection={clearSelection}
          actions={bulkActions}
        />
      )}

      {/* Main Table Container */}
      <div className="rounded-xl border border-border bg-card shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={pageSize || 5} />
          </div>
        ) : displayedData.length === 0 ? (
          <div className="py-12">
            <EmptyState
              title={emptyTitle}
              description={emptyDescription}
              icon={Inbox}
              action={emptyAction}
            />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                {enableRowSelection && (
                  <TableHead className="w-12 text-center">
                    <div className="flex items-center justify-center">
                      <Checkbox
                        checked={isAllDisplayedSelected}
                        indeterminate={isSomeDisplayedSelected}
                        onCheckedChange={(checked) =>
                          handleSelectAll(Boolean(checked))
                        }
                        aria-label="Select all rows"
                      />
                    </div>
                  </TableHead>
                )}

                {visibleColumns.map((col) => {
                  const isSorted = sortState.columnId === col.id;
                  const direction = sortState.direction;

                  return (
                    <TableHead
                      key={col.id}
                      className={cn(
                        "text-xs font-semibold text-muted-foreground whitespace-nowrap",
                        col.sortable &&
                          "cursor-pointer select-none hover:text-foreground",
                        col.headerClassName,
                      )}
                      onClick={() => col.sortable && handleSort(col.id)}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col.header}</span>
                        {col.sortable && (
                          <span className="text-muted-foreground/70">
                            {isSorted ? (
                              direction === "asc" ? (
                                <ArrowUp className="size-3.5 text-primary" />
                              ) : (
                                <ArrowDown className="size-3.5 text-primary" />
                              )
                            ) : (
                              <ArrowUpDown className="size-3.5" />
                            )}
                          </span>
                        )}
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>

            <TableBody>
              {displayedData.map((row, rowIdx) => {
                const id = getRowId(row, rowIdx);
                const isSelected = selectedIds.has(id);

                return (
                  <TableRow
                    key={id}
                    data-state={isSelected ? "selected" : undefined}
                    className={cn(
                      "transition-colors",
                      isSelected && "bg-primary/5 hover:bg-primary/10",
                    )}
                  >
                    {enableRowSelection && (
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              handleSelectRow(id, Boolean(checked))
                            }
                            aria-label={`Select row ${rowIdx + 1}`}
                          />
                        </div>
                      </TableCell>
                    )}

                    {visibleColumns.map((col) => {
                      let cellContent: React.ReactNode;
                      if (col.cell) {
                        const val = col.accessorKey
                          ? row[col.accessorKey]
                          : col.accessorFn?.(row);
                        cellContent = col.cell({
                          row,
                          value: val,
                          index: rowIdx,
                        });
                      } else if (col.accessorKey) {
                        cellContent = row[col.accessorKey];
                      } else if (col.accessorFn) {
                        cellContent = col.accessorFn(row);
                      } else {
                        cellContent = null;
                      }

                      return (
                        <TableCell
                          key={col.id}
                          className={cn("text-xs", col.className)}
                        >
                          {cellContent}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        {/* Integrated Pagination Footer */}
        {paginated && sortedData.length > 0 && !isLoading && (
          <div className="border-t border-border/60 bg-card px-4 py-2">
            <Pagination
              pageIndex={pageIndex}
              pageSize={pageSize}
              totalCount={sortedData.length}
              onPageChange={setPageIndex}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPageIndex(0);
              }}
              pageSizeOptions={pageSizeOptions}
            />
          </div>
        )}
      </div>
    </div>
  );
}
