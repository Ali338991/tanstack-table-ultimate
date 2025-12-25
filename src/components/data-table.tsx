import type { DropResult } from "@hello-pangea/dnd";
import type { Row, RowSelectionState, Updater } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { useMediaQuery } from "../hooks/use-media-query";
import { cn } from "../utils/cn";
import FlatTable from "./flat-table";
import SectionedTable from "./sectioned-table";
import { DefaultPagination } from "./ui/pagination";
import type { DataTableProps, DataTableSectionItem, PaginationRenderProps } from "../types";
import { DEFAULT_LIMIT } from "../types";

// Re-export types for external use
export type { DataTableProps, DataTableSectionItem };

// Legacy export name for backward compatibility
export type DataTableV3Props<
  TData extends Record<string, unknown>,
  TValue = unknown,
> = DataTableProps<TData, TValue>;

export const DataTable = <TData extends Record<string, unknown>, TValue = unknown>({
  columns,
  data,
  sections,
  outerShadow = true,
  page,
  setPage,
  total,
  limit = DEFAULT_LIMIT,
  hidePagination,
  enableRowSelection = false,
  tableId,
  enableRowDrag = false,
  isDragDisabled = false,
  showDragableIcon = true,
  onRowDragEnd,
  isDraggable = false,
  onDragEnd,
  className,
  baseClass,
  emptyStateMessage = "No data available",
  rowClassName,
  headerClassName,
  cellClassName,
  sectionTitleClassName = "bg-gray-100 px-3 py-2 font-medium",
  showDivider = true,
  isLoading = false,
  initialSorting = [],
  columnVisibility,
  onColumnVisibilityChange,
  tableMetaData,
  enableSectionSelection = false,
  idField = "",
  // Backward compatibility props
  rowSelection: externalRowSelection,
  onRowSelectionChange: externalOnRowSelectionChange,
  // Custom components
  components,
}: DataTableProps<TData, TValue>) => {
  const isDragEnabled = enableRowDrag || isDraggable;
  const hasSections = sections && sections.length > 0;
  const isSmallScreen = useMediaQuery("(max-width: 1024px)");
  const showDragIcon = isSmallScreen || showDragableIcon;

  // State
  const [sorting, setSorting] = useState<SortingState>(initialSorting);

  // For backward compatibility: use external rowSelection if provided
  // Otherwise, selection is handled directly by Zustand in each checkbox component
  const rowSelection = externalRowSelection ?? {};

  // Build a lookup Map once when data changes - O(n) once, then O(1) lookups
  // Used to get full row objects when toggling selection
  const rowLookupMap = useMemo(() => {
    if (!idField) return new Map<string, TData>();

    const map = new Map<string, TData>();
    const allData = hasSections ? sections?.flatMap((s) => s.data) || [] : data;

    for (const item of allData) {
      const id = (item as Record<string, unknown>)[idField] as string;
      if (id) map.set(id, item);
    }

    return map;
  }, [data, sections, hasSections, idField]);

  // Selection change handler - only used for backward compatibility
  const handleRowSelectionChange = useCallback(
    (updaterOrValue: Updater<RowSelectionState>) => {
      if (externalOnRowSelectionChange) {
        externalOnRowSelectionChange(updaterOrValue);
      }
      // If using Zustand (tableId provided), selection is handled directly
      // by checkbox components via useIsRowSelected hook
    },
    [externalOnRowSelectionChange],
  );

  // Handle loading state with skeleton data
  const tableData = useMemo(() => {
    if (isLoading) {
      return Array(10)
        .fill(null)
        .map((_, index) => ({ id: `loading-${index}` }) as unknown as TData);
    }

    if (!hasSections) {
      return data;
    }

    return sections?.flatMap((section) => section.data) || [];
  }, [data, isLoading, hasSections, sections]);

  // Create main table instance
  const table = useReactTable({
    data: tableData,
    columns: columns.map((column) => ({
      ...column,
      enableSorting: column.enableSorting || false,
    })),
    state: {
      sorting,
      pagination: {
        pageIndex: page ?? 0,
        pageSize: limit ?? DEFAULT_LIMIT,
      },
      rowSelection,
      columnVisibility: columnVisibility || {},
    },
    rowCount: total,
    manualPagination: true,
    enableRowSelection,
    onRowSelectionChange: handleRowSelectionChange,
    enableMultiRowSelection: true,
    onSortingChange: setSorting,
    onColumnVisibilityChange,
    getRowId: idField ? (row) => (row as Record<string, unknown>)[idField] as string : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    meta: tableMetaData,
  });

  // Helper to get row class names
  const getRowClassNames = useCallback(
    (row: Row<TData>) => {
      if (typeof rowClassName === "function") {
        return rowClassName(row);
      }
      return rowClassName || "";
    },
    [rowClassName],
  );

  // Helper to safely get row ID dynamically
  const getSectionRowId = useCallback(
    (row: Row<TData>): string => {
      const original = row.original as TData;
      return original?.[idField] as string;
    },
    [idField],
  );

  // Drag and drop handler
  const onDragEndHandler = useCallback(
    (result: DropResult) => {
      if (!result.destination || result.destination.index === result.source.index) {
        return;
      }

      let sectionId: string | undefined;
      if (result.destination.droppableId.startsWith("section-")) {
        sectionId = result.destination.droppableId.substring(8);
      }

      if (onRowDragEnd) {
        onRowDragEnd(result, sectionId);
      } else if (onDragEnd) {
        onDragEnd(result);
      }
    },
    [onRowDragEnd, onDragEnd],
  );

  // Determine if we should show empty state
  const showEmptyState =
    !isLoading && (!data || data.length === 0) && (!sections || sections.length === 0);

  // Batch common props for cleaner component usage
  const sharedTableProps = {
    table,
    columns,
    isLoading,
    isDragEnabled,
    isDragDisabled,
    showDragIcon,
    showDivider,
    outerShadow,
    headerClassName,
    cellClassName,
    isSmallScreen,
    getRowClassNames,
    onDragEndHandler,
    SkeletonComponent: components?.Skeleton,
  };

  const sectionProps = {
    sections: sections ?? [],
    sectionTitleClassName,
    enableSectionSelection,
    idField,
    tableId,
    rowLookupMap,
    getSectionRowId,
    CheckboxComponent: components?.Checkbox,
  };

  // Pagination props
  const PaginationComponent = components?.Pagination || DefaultPagination;
  const currentPage = table.getState()?.pagination?.pageIndex || 1;
  const pageSize = table.getState()?.pagination?.pageSize || limit;
  const totalItems = total || 0;
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const paginationProps: PaginationRenderProps = {
    page: currentPage,
    totalPages: table.getPageCount(),
    onPageChange: (newPage: number) => {
      table.setPageIndex(newPage);
      if (setPage) {
        setPage(newPage);
      }
    },
    startItem,
    endItem,
    totalItems,
  };

  return (
    <div className={cn("w-full", baseClass, className)}>
      {showEmptyState ? (
        <div
          className={cn(
            "flex w-full items-center justify-center rounded-md p-8",
            outerShadow ? "shadow-sm" : "",
          )}
        >
          <div className="text-center text-gray-500">
            {typeof emptyStateMessage === "string" ? <p>{emptyStateMessage}</p> : emptyStateMessage}
          </div>
        </div>
      ) : (
        <>
          {hasSections && sections ? (
            <SectionedTable {...sharedTableProps} {...sectionProps} />
          ) : (
            <FlatTable {...sharedTableProps} />
          )}

          {!hidePagination && (
            <PaginationComponent {...paginationProps} />
          )}
        </>
      )}
    </div>
  );
};
