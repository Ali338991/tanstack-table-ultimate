import { flexRender } from "@tanstack/react-table";
import { memo } from "react";
import { cn } from "../../utils/cn";
import type { MemoizedCellProps } from "../../types";

/**
 * Memoized cell component to prevent re-renders
 * IMPORTANT: isSelected must be passed explicitly for proper comparison
 */
const MemoizedCell = <TData extends Record<string, unknown>>({
  cell,
  cellClassName,
  isSelected: _isSelected, // Used in comparison function, not in render
}: MemoizedCellProps<TData>) => {
  return (
    <td
      className={cn(
        "border-b border-gray-200 p-3",
        cellClassName,
        cell.column.columnDef.meta?.cellClassName,
        cell.column.columnDef.meta?.className,
      )}
      style={{
        width: cell.column.getSize() !== 150 ? cell.column.getSize() : undefined,
        minWidth: cell.column.columnDef.minSize,
        maxWidth: cell.column.columnDef.maxSize,
      }}
    >
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
  );
};

const arePropsEqual = <TData extends Record<string, unknown>>(
  prevProps: MemoizedCellProps<TData>,
  nextProps: MemoizedCellProps<TData>,
) => {
  // Compare cell ID and selection state
  const basicEqual =
    prevProps.cell.id === nextProps.cell.id && prevProps.isSelected === nextProps.isSelected;

  // Also compare row data reference - if data changed, row.original will be a new reference
  // This ensures cells re-render when their data is updated (e.g., visibility changes)
  const dataEqual = prevProps.cell.row.original === nextProps.cell.row.original;

  return basicEqual && dataEqual;
};

export default memo(MemoizedCell, arePropsEqual) as typeof MemoizedCell;
