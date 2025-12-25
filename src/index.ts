// Main component exports
export { DataTable } from "./components/data-table";
export type { DataTableProps, DataTableSectionItem, DataTableV3Props } from "./components/data-table";

// Sub-components for advanced usage
export { default as FlatTable } from "./components/flat-table";
export { default as SectionedTable } from "./components/sectioned-table";
export { default as TableHeader } from "./components/table-header";
export { default as TableRows } from "./components/table-rows";
export { default as SkeletonRows } from "./components/skeleton-rows";

// Memoized components
export {
  MemoizedCell,
  MemoizedRowContent,
  MemoizedTableRow,
  MemoizedDraggableRowInner,
} from "./components/memoized";

// Default UI components (can be replaced via render props)
export { DefaultSkeleton } from "./components/ui/skeleton";
export { DefaultCheckbox } from "./components/ui/checkbox";
export { DefaultPagination } from "./components/ui/pagination";

// Selection store and hooks
export {
  useTableSelectionStore,
  useIsRowSelected,
  useSelectedCount,
  useSelectedIds,
  useSelectedRows,
  selectionActions,
} from "./store/selection-store";

// Types
export type {
  // Core types
  SelectionProps,
  SelectionStateProps,
  DragConfigProps,
  TableStyleProps,
  RowStateProps,
  
  // UI component render props
  CheckboxRenderProps,
  PaginationRenderProps,
  SkeletonRenderProps,
  CustomUIComponents,
  
  // Component props
  MemoizedCellProps,
  MemoizedRowContentProps,
  MemoizedTableRowProps,
  MemoizedDraggableRowInnerProps,
  TableHeaderProps,
  SkeletonRowsProps,
  TableRowsProps,
  FlatTableProps,
  SectionedTableProps,
} from "./types";

// Constants
export { DEFAULT_LIMIT } from "./types";

// Utilities
export { cn } from "./utils/cn";
export { useMediaQuery } from "./hooks/use-media-query";
