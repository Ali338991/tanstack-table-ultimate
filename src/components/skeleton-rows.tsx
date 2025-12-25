import { memo } from "react";
import { DefaultSkeleton } from "./ui/skeleton";
import type { SkeletonRowsProps } from "../types";

/**
 * Skeleton rows component - renders loading placeholder rows
 */
const SkeletonRows = <TData extends Record<string, unknown>, TValue = unknown>({
  columns,
  isDragEnabled,
  showDragIcon,
  rowCount = 10,
  SkeletonComponent,
}: SkeletonRowsProps<TData, TValue>) => {
  const Skeleton = SkeletonComponent || DefaultSkeleton;

  return (
    <tbody>
      {Array(rowCount)
        .fill(0)
        .map((_, rowIndex) => (
          <tr key={`skeleton-row-${rowIndex}`}>
            {isDragEnabled && showDragIcon && (
              <td className="w-10 border-b border-gray-200 p-2">
                <Skeleton className="h-6 w-6 rounded-md" />
              </td>
            )}
            {columns.map((_column, cellIndex) => (
              <td
                key={`skeleton-cell-${rowIndex}-${cellIndex}`}
                className="border-b border-gray-200 p-3"
              >
                <Skeleton className="h-5 w-full rounded-md" />
              </td>
            ))}
          </tr>
        ))}
    </tbody>
  );
};

const arePropsEqual = <TData extends Record<string, unknown>, TValue = unknown>(
  prevProps: SkeletonRowsProps<TData, TValue>,
  nextProps: SkeletonRowsProps<TData, TValue>,
) => {
  return (
    prevProps.columns.length === nextProps.columns.length &&
    prevProps.isDragEnabled === nextProps.isDragEnabled &&
    prevProps.showDragIcon === nextProps.showDragIcon &&
    prevProps.rowCount === nextProps.rowCount
  );
};

export default memo(SkeletonRows, arePropsEqual) as typeof SkeletonRows;
