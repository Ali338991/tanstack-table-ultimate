import { Draggable } from "@hello-pangea/dnd";
import { cn } from "../utils/cn";
import { MemoizedDraggableRowInner, MemoizedTableRow } from "./memoized";
import type { TableRowsProps } from "../types";

/**
 * Table rows component - renders data rows with optional drag support
 */
const TableRows = <TData extends Record<string, unknown>>({
  rows,
  sectionId,
  isDragEnabled,
  isDragDisabled,
  showDragIcon,
  showDivider,
  cellClassName,
  isSmallScreen,
  getRowClassNames,
}: TableRowsProps<TData>) => {
  if (rows.length === 0) return null;

  return (
    <>
      {rows.map((row, rowIndex) => {
        // Generate a stable row ID for draggable
        const rowId = sectionId
          ? `${sectionId}-item-${rowIndex}-${row.id}`
          : `item-${rowIndex}-${row.id}`;

        // Get selection state as a value
        const isSelected = row.getIsSelected();

        // Apply row class names
        const baseRowClasses = cn(
          "transition-colors hover:bg-gray-50",
          showDivider ? "border-b border-gray-200" : "",
          getRowClassNames(row),
        );
        const rowClasses = cn(baseRowClasses, isSelected ? "bg-blue-50" : "");

        return isDragEnabled ? (
          <Draggable
            key={rowId}
            draggableId={rowId}
            index={rowIndex}
            isDragDisabled={isDragDisabled}
          >
            {(provided, snapshot) => (
              <tr
                ref={provided.innerRef}
                {...provided.draggableProps}
                {...(!isSmallScreen ? provided.dragHandleProps : {})}
                className={cn(rowClasses, snapshot.isDragging ? "bg-blue-100" : "")}
                data-state={isSelected ? "selected" : undefined}
              >
                <MemoizedDraggableRowInner
                  row={row}
                  isSelected={isSelected}
                  isDragEnabled={isDragEnabled}
                  showDragIcon={showDragIcon}
                  isDragDisabled={isDragDisabled}
                  cellClassName={cellClassName}
                  dragHandleProps={isSmallScreen ? provided.dragHandleProps : null}
                />
              </tr>
            )}
          </Draggable>
        ) : (
          <MemoizedTableRow
            key={rowId}
            row={row}
            rowId={rowId}
            rowClasses={rowClasses}
            isSelected={isSelected}
            isDragEnabled={isDragEnabled}
            showDragIcon={showDragIcon}
            isDragDisabled={isDragDisabled}
            cellClassName={cellClassName}
          />
        );
      })}
    </>
  );
};

// NOTE: TableRows is intentionally NOT memoized.
// It's a lightweight component that just maps over rows - the expensive work
// is done by the memoized child components (MemoizedTableRow, MemoizedDraggableRowInner)
// which only re-render when their specific row's selection state changes.
export default TableRows;
