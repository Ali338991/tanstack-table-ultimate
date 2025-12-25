import { memo } from "react";
import MemoizedRowContent from "./row-content";
import type { MemoizedDraggableRowInnerProps } from "../../types";

/**
 * Memoized draggable table row - inner content that gets memoized
 * IMPORTANT: isSelected must be passed explicitly for proper comparison
 */
const MemoizedDraggableRowInner = <TData extends Record<string, unknown>>({
  row,
  isSelected,
  isDragEnabled,
  showDragIcon,
  isDragDisabled,
  cellClassName,
  dragHandleProps,
}: MemoizedDraggableRowInnerProps<TData>) => {
  return (
    <MemoizedRowContent
      row={row}
      isSelected={isSelected}
      isDragEnabled={isDragEnabled}
      showDragIcon={showDragIcon}
      isDragDisabled={isDragDisabled}
      cellClassName={cellClassName}
      dragHandleProps={dragHandleProps}
    />
  );
};

const arePropsEqual = <TData extends Record<string, unknown>>(
  prevProps: MemoizedDraggableRowInnerProps<TData>,
  nextProps: MemoizedDraggableRowInnerProps<TData>,
) => {
  // Compare row ID and selection state
  const basicEqual =
    prevProps.row.id === nextProps.row.id && prevProps.isSelected === nextProps.isSelected;

  // Also compare row data reference - if data changed, row.original will be a new reference
  // This ensures rows re-render when their data is updated (e.g., visibility changes)
  const dataEqual = prevProps.row.original === nextProps.row.original;

  return basicEqual && dataEqual;
};

export default memo(MemoizedDraggableRowInner, arePropsEqual) as typeof MemoizedDraggableRowInner;
