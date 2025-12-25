import type { DraggableProvidedDragHandleProps, DropResult } from "@hello-pangea/dnd";
import type {
  Cell,
  ColumnDef,
  Row,
  RowData,
  RowSelectionState,
  SortingState,
  Table,
  Updater,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

// ============================================================================
// TanStack Table Module Augmentation
// ============================================================================

declare module "@tanstack/react-table" {
  // biome-ignore lint/correctness/noUnusedVariables: Required for module augmentation
  interface ColumnMeta<TData extends RowData, TValue> {
    className?: string;
    headerClassName?: string;
    cellClassName?: string;
  }
}

// ============================================================================
// Common/Shared Props - Reusable across components
// ============================================================================

/** Selection props - used by DataTable */
export interface SelectionProps {
  /** Unique table ID for Zustand store - enables selection tracking */
  tableId?: string;
}

/** Selection state props - used by sectioned table */
export interface SelectionStateProps<TData = unknown> {
  tableId?: string;
  rowLookupMap?: Map<string, TData>;
}

/** Drag configuration props */
export interface DragConfigProps {
  isDragEnabled: boolean;
  isDragDisabled: boolean;
  showDragIcon: boolean;
}

/** Table styling props */
export interface TableStyleProps {
  headerClassName?: string;
  cellClassName?: string;
  showDivider: boolean;
  outerShadow: boolean;
}

/** Row state props - common across memoized row components */
export interface RowStateProps<TData extends Record<string, unknown>> {
  row: Row<TData>;
  isSelected: boolean;
  isDragEnabled: boolean;
  showDragIcon: boolean;
  isDragDisabled: boolean;
  cellClassName?: string;
}

// ============================================================================
// Data Types
// ============================================================================

/** Section item for grouped data display */
export interface DataTableSectionItem<TData> {
  id: string;
  title: string;
  data: TData[];
}

// ============================================================================
// UI Component Render Props
// ============================================================================

/** Props for custom checkbox component */
export interface CheckboxRenderProps {
  isSelected: boolean;
  isIndeterminate?: boolean;
  isDisabled?: boolean;
  onChange: () => void;
  ariaLabel?: string;
}

/** Props for custom pagination component */
export interface PaginationRenderProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  startItem: number;
  endItem: number;
  totalItems: number;
}

/** Props for custom skeleton component */
export interface SkeletonRenderProps {
  className?: string;
}

/** Custom UI components that can be provided to the DataTable */
export interface CustomUIComponents {
  /** Custom checkbox component */
  Checkbox?: React.ComponentType<CheckboxRenderProps>;
  /** Custom pagination component */
  Pagination?: React.ComponentType<PaginationRenderProps>;
  /** Custom skeleton loading component */
  Skeleton?: React.ComponentType<SkeletonRenderProps>;
}

// ============================================================================
// Main DataTable Props
// ============================================================================

export interface DataTableProps<TData extends Record<string, unknown>, TValue = unknown>
  extends SelectionProps {
  // Core data
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sections?: DataTableSectionItem<TData>[];

  // Pagination
  page?: number;
  setPage?: (page: number) => void;
  total?: number;
  limit?: number;
  hidePagination?: boolean;

  // Selection
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  enableSectionSelection?: boolean;
  idField?: string;
  /** External row selection state (for backward compatibility) */
  rowSelection?: RowSelectionState;
  /** External row selection change handler (for backward compatibility) */
  onRowSelectionChange?: (updaterOrValue: Updater<RowSelectionState>) => void;

  // Drag & Drop
  enableRowDrag?: boolean;
  isDragDisabled?: boolean;
  showDragableIcon?: boolean;
  isDraggable?: boolean;
  onRowDragEnd?: (result: DropResult, sectionId?: string) => void;
  onDragEnd?: (result: DropResult) => void;

  // Styling
  className?: string;
  baseClass?: string;
  rowClassName?: string | ((row: Row<TData>) => string);
  headerClassName?: string;
  cellClassName?: string;
  sectionTitleClassName?: string;
  showDivider?: boolean;
  outerShadow?: boolean;

  // State
  isLoading?: boolean;
  initialSorting?: SortingState;
  columnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (updaterOrValue: Updater<Record<string, boolean>>) => void;
  tableMetaData?: Record<string, unknown>;
  emptyStateMessage?: string | ReactNode;

  // Custom UI components
  components?: CustomUIComponents;
}

// ============================================================================
// Memoized Component Props
// ============================================================================

/** Props for memoized cell component */
export interface MemoizedCellProps<TData extends Record<string, unknown>> {
  cell: Cell<TData, unknown>;
  cellClassName?: string;
  isSelected: boolean;
}

/** Props for memoized row content component */
export interface MemoizedRowContentProps<TData extends Record<string, unknown>>
  extends RowStateProps<TData> {
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
}

/** Props for memoized table row component */
export interface MemoizedTableRowProps<TData extends Record<string, unknown>>
  extends RowStateProps<TData> {
  rowId: string;
  rowClasses: string;
}

/** Props for memoized draggable row inner component */
export interface MemoizedDraggableRowInnerProps<TData extends Record<string, unknown>>
  extends RowStateProps<TData> {
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
}

// ============================================================================
// Table Sub-Component Props
// ============================================================================

/** Props for table header component */
export interface TableHeaderProps<TData extends Record<string, unknown>> {
  table: Table<TData>;
  isDragEnabled: boolean;
  showDragIcon: boolean;
  headerClassName?: string;
}

/** Props for skeleton rows component */
export interface SkeletonRowsProps<TData extends Record<string, unknown>, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[];
  isDragEnabled: boolean;
  showDragIcon: boolean;
  rowCount?: number;
  SkeletonComponent?: React.ComponentType<SkeletonRenderProps>;
}

/** Props for table rows renderer */
export interface TableRowsProps<TData extends Record<string, unknown>> extends DragConfigProps {
  rows: Row<TData>[];
  sectionId?: string;
  showDivider: boolean;
  cellClassName?: string;
  isSmallScreen: boolean;
  getRowClassNames: (row: Row<TData>) => string;
}

/** Base props shared by FlatTable and SectionedTable */
interface BaseTableProps<TData extends Record<string, unknown>, TValue = unknown>
  extends DragConfigProps,
    TableStyleProps {
  table: Table<TData>;
  columns: ColumnDef<TData, TValue>[];
  isLoading: boolean;
  isSmallScreen: boolean;
  getRowClassNames: (row: Row<TData>) => string;
  onDragEndHandler: (result: DropResult) => void;
  SkeletonComponent?: React.ComponentType<SkeletonRenderProps>;
}

/** Props for flat table component */
export interface FlatTableProps<TData extends Record<string, unknown>, TValue = unknown>
  extends BaseTableProps<TData, TValue> {}

/** Props for sectioned table component */
export interface SectionedTableProps<TData extends Record<string, unknown>, TValue = unknown>
  extends BaseTableProps<TData, TValue>,
    SelectionStateProps<TData> {
  sections: DataTableSectionItem<TData>[];
  sectionTitleClassName?: string;
  enableSectionSelection: boolean;
  idField: string;
  getSectionRowId: (row: Row<TData>) => string;
  CheckboxComponent?: React.ComponentType<CheckboxRenderProps>;
}

// ============================================================================
// Default Constants
// ============================================================================

/** Default pagination limit */
export const DEFAULT_LIMIT = 10;
