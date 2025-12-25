import { flexRender } from "@tanstack/react-table";
import { cn } from "../utils/cn";
import type { TableHeaderProps } from "../types";

/**
 * Sort indicator icon component
 */
const SortIcon = ({ isSorted }: { isSorted: false | "asc" | "desc" }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn(
      "ml-1 h-4 w-4",
      isSorted === "desc" && "rotate-180 transform transition-transform",
      isSorted === "asc" && "transform transition-transform",
      !isSorted && "text-gray-300"
    )}
  >
    <path d="M7 15l5 5 5-5" />
    <path d="M7 9l5-5 5 5" />
  </svg>
);

/**
 * Table header component - renders column headers with sorting indicators
 */
const TableHeader = <TData extends Record<string, unknown>>({
  table,
  isDragEnabled,
  showDragIcon,
  headerClassName,
}: TableHeaderProps<TData>) => {
  return (
    <thead className="text-gray-500">
      <tr>
        {/* Drag handle column header */}
        {isDragEnabled && showDragIcon && (
          <th className="w-10 border-b border-gray-200 p-2">
            <span className="sr-only">Drag handle</span>
          </th>
        )}

        {/* Column headers */}
        {table.getHeaderGroups().map((headerGroup) =>
          headerGroup.headers.map((header) => (
            <th
              key={header.id}
              colSpan={header.colSpan}
              className={cn(
                "border-b border-gray-200 px-3 py-3 text-left text-sm font-normal",
                header.column.getCanSort() && "cursor-pointer select-none",
                headerClassName,
                header.column.columnDef.meta?.headerClassName,
              )}
              style={{
                width: header.column.columnDef.size,
                minWidth: header.column.columnDef.minSize,
                maxWidth: header.column.columnDef.maxSize,
              }}
              onClick={header.column.getToggleSortingHandler()}
            >
              <div className="flex items-center">
                {header.isPlaceholder ? null : (
                  <>
                    {flexRender(header.column.columnDef.header, header.getContext())}

                    {/* Sort indicator */}
                    {header.column.getCanSort() && (
                      <div className="ml-1">
                        <SortIcon isSorted={header.column.getIsSorted()} />
                      </div>
                    )}
                  </>
                )}
              </div>
            </th>
          )),
        )}
      </tr>
    </thead>
  );
};

// NOTE: TableHeader is intentionally NOT memoized.
// It needs to re-render to show updated "select all" checkbox state.
// The render is lightweight (just column headers).
export default TableHeader;
