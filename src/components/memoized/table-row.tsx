import { memo } from "react";
import MemoizedRowContent from "./row-content";
import type { MemoizedTableRowProps } from "../../types";

/**
 * Memoized table row for non-draggable rows
 */
const MemoizedTableRow = <TData extends Record<string, unknown>>({
  row,
  rowId: _rowId, // Used in comparison function
  rowClasses,
  isSelected,
  isDragEnabled,
  showDragIcon,
  isDragDisabled,
  cellClassName,
}: MemoizedTableRowProps<TData>) => {
  return (
    <tr className={rowClasses} data-state={isSelected ? "selected" : undefined}>
      <MemoizedRowContent
        row={row}
        isSelected={isSelected}
        isDragEnabled={isDragEnabled}
        showDragIcon={showDragIcon}
        isDragDisabled={isDragDisabled}
        cellClassName={cellClassName}
      />
    </tr>
  );
};

const arePropsEqual = <TData extends Record<string, unknown>>(
  prevProps: MemoizedTableRowProps<TData>,
  nextProps: MemoizedTableRowProps<TData>,
) => {
  // Compare row ID and selection state
  const basicEqual =
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.rowId === nextProps.rowId &&
    prevProps.row.id === nextProps.row.id;

  // Also compare row data reference - if data changed, row.original will be a new reference
  // This ensures rows re-render when their data is updated (e.g., visibility changes)
  const dataEqual = prevProps.row.original === nextProps.row.original;

  return basicEqual && dataEqual;
};

export default memo(MemoizedTableRow, arePropsEqual) as typeof MemoizedTableRow;
