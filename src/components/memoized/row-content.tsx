import { memo } from "react";
import { cn } from "../../utils/cn";
import MemoizedCell from "./cell";
import type { MemoizedRowContentProps } from "../../types";

/**
 * Drag handle icon component
 */
const DragHandleIcon = ({ isDragDisabled }: { isDragDisabled: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("text-gray-400", isDragDisabled && "opacity-40 cursor-not-allowed")}
  >
    <path d="M5 9l-3 3l3 3" />
    <path d="M9 5l3-3l3 3" />
    <path d="M15 19l-3 3l-3-3" />
    <path d="M19 9l3 3l-3 3" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <line x1="12" y1="2" x2="12" y2="22" />
  </svg>
);

/**
 * Memoized row content component
 * IMPORTANT: isSelected must be passed explicitly for proper comparison
 */
const MemoizedRowContent = <TData extends Record<string, unknown>>({
  row,
  isSelected,
  isDragEnabled,
  showDragIcon,
  isDragDisabled,
  cellClassName,
  dragHandleProps,
}: MemoizedRowContentProps<TData>) => {
  return (
    <>
      {isDragEnabled && showDragIcon && (
        <td className="w-10 border-b border-gray-200 p-2">
          <div className="flex items-center justify-center" {...dragHandleProps}>
            <DragHandleIcon isDragDisabled={isDragDisabled} />
          </div>
        </td>
      )}
      {row.getVisibleCells().map((cell) => (
        <MemoizedCell
          key={cell.id}
          cell={cell}
          cellClassName={cellClassName}
          isSelected={isSelected}
        />
      ))}
    </>
  );
};

const arePropsEqual = <TData extends Record<string, unknown>>(
  prevProps: MemoizedRowContentProps<TData>,
  nextProps: MemoizedRowContentProps<TData>,
) => {
  // Compare basic props
  const basicEqual =
    prevProps.row.id === nextProps.row.id &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.isDragEnabled === nextProps.isDragEnabled &&
    prevProps.showDragIcon === nextProps.showDragIcon &&
    prevProps.isDragDisabled === nextProps.isDragDisabled;

  // Also compare row data reference - if data changed, row.original will be a new reference
  // This ensures row content re-renders when their data is updated (e.g., visibility changes)
  const dataEqual = prevProps.row.original === nextProps.row.original;

  return basicEqual && dataEqual;
};

export default memo(MemoizedRowContent, arePropsEqual) as typeof MemoizedRowContent;
