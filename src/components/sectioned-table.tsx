import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import type { Row } from "@tanstack/react-table";
import React, { memo, useCallback } from "react";
import { cn } from "../utils/cn";
import { DefaultCheckbox } from "./ui/checkbox";
import SkeletonRows from "./skeleton-rows";
import TableHeader from "./table-header";
import TableRows from "./table-rows";
import { selectionActions, useTableSelectionStore } from "../store/selection-store";
import type { SectionedTableProps, CheckboxRenderProps } from "../types";

/**
 * Section checkbox - subscribes to selection state for all rows in section
 */
const SectionCheckbox = memo(function SectionCheckbox<TData>({
  tableId,
  rowIds,
  rowLookupMap,
  disabled,
  CheckboxComponent,
}: {
  tableId: string;
  rowIds: string[];
  rowLookupMap?: Map<string, TData>;
  disabled: boolean;
  CheckboxComponent?: React.ComponentType<CheckboxRenderProps>;
}) {
  // Subscribe to selection state for this section's rows
  const selectedCount = useTableSelectionStore((state) => {
    const tableSelection = state.selections[tableId] || {};
    return rowIds.filter((id) => tableSelection[id]).length;
  });

  const isAllSelected = rowIds.length > 0 && selectedCount === rowIds.length;
  const isSomeSelected = selectedCount > 0 && selectedCount < rowIds.length;

  const handleChange = useCallback(() => {
    if (isAllSelected) {
      // Deselect all in section
      const rows: Array<{ id: string; data: TData }> = [];
      for (const id of rowIds) {
        const data = rowLookupMap?.get(id);
        if (data !== undefined) {
          rows.push({ id, data });
        }
      }
      selectionActions.setMultipleRows(tableId, rows, false);
    } else {
      // Select all in section - pass full row data
      const rows: Array<{ id: string; data: TData }> = [];
      for (const id of rowIds) {
        const data = rowLookupMap?.get(id);
        if (data !== undefined) {
          rows.push({ id, data });
        }
      }
      selectionActions.setMultipleRows(tableId, rows, true);
    }
  }, [tableId, rowIds, rowLookupMap, isAllSelected]);

  const Checkbox = CheckboxComponent || DefaultCheckbox;

  return (
    <Checkbox
      isDisabled={disabled}
      isSelected={isAllSelected}
      isIndeterminate={isSomeSelected}
      onChange={handleChange}
      ariaLabel="Select section"
    />
  );
});

/**
 * Sectioned table component - renders table with grouped sections
 */
const SectionedTable = <TData extends Record<string, unknown>, TValue = unknown>({
  table,
  columns,
  sections,
  isLoading,
  isDragEnabled,
  isDragDisabled,
  showDragIcon,
  showDivider,
  outerShadow,
  headerClassName,
  cellClassName,
  sectionTitleClassName,
  isSmallScreen,
  enableSectionSelection,
  idField,
  tableId,
  rowLookupMap,
  getRowClassNames,
  getSectionRowId,
  onDragEndHandler,
  SkeletonComponent,
  CheckboxComponent,
}: SectionedTableProps<TData, TValue>) => {
  return (
    <div className={cn("overflow-hidden rounded-md", outerShadow ? "shadow-sm" : "")}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <TableHeader
            table={table}
            isDragEnabled={isDragEnabled}
            showDragIcon={showDragIcon}
            headerClassName={headerClassName}
          />

          {isLoading ? (
            <SkeletonRows
              columns={columns}
              isDragEnabled={isDragEnabled}
              showDragIcon={showDragIcon}
              SkeletonComponent={SkeletonComponent}
            />
          ) : (
            sections.map((section) => {
              // Find rows that belong to this section
              const sectionRowIds = section.data
                .map((item) => table.getRowModel().rows.find((row) => row.original === item)?.id)
                .filter((id): id is string => Boolean(id));

              const sectionRows = table
                .getRowModel()
                .rows.filter((row) => sectionRowIds.includes(row.id));

              // Get row IDs for section checkbox
              const rowIdsForCheckbox = sectionRows.map((row) => getSectionRowId(row));

              return (
                <React.Fragment key={section.id}>
                  {/* Section header */}
                  <tbody>
                    <tr className="bg-gray-100">
                      <td
                        colSpan={columns.length + (isDragEnabled && showDragIcon ? 1 : 0)}
                        className={cn("text-left", sectionTitleClassName)}
                      >
                        <div className="flex items-center gap-2">
                          {enableSectionSelection && idField && tableId && (
                            <SectionCheckbox
                              tableId={tableId}
                              rowIds={rowIdsForCheckbox}
                              rowLookupMap={rowLookupMap}
                              disabled={
                                sectionRows.length === 0 ||
                                !idField ||
                                !getSectionRowId(sectionRows?.[0] as Row<TData>)
                              }
                              CheckboxComponent={CheckboxComponent}
                            />
                          )}
                          {section.title}
                        </div>
                      </td>
                    </tr>
                  </tbody>

                  {/* Section rows */}
                  {isDragEnabled ? (
                    <DragDropContext onDragEnd={onDragEndHandler}>
                      <Droppable droppableId={`section-${section.id}`}>
                        {(provided) => (
                          <tbody {...provided.droppableProps} ref={provided.innerRef}>
                            <TableRows
                              rows={sectionRows}
                              sectionId={section.id}
                              isDragEnabled={isDragEnabled}
                              isDragDisabled={isDragDisabled}
                              showDragIcon={showDragIcon}
                              showDivider={showDivider}
                              cellClassName={cellClassName}
                              isSmallScreen={isSmallScreen}
                              getRowClassNames={getRowClassNames}
                            />
                            {provided.placeholder}
                          </tbody>
                        )}
                      </Droppable>
                    </DragDropContext>
                  ) : (
                    <tbody>
                      <TableRows
                        rows={sectionRows}
                        isDragEnabled={isDragEnabled}
                        isDragDisabled={isDragDisabled}
                        showDragIcon={showDragIcon}
                        showDivider={showDivider}
                        cellClassName={cellClassName}
                        isSmallScreen={isSmallScreen}
                        getRowClassNames={getRowClassNames}
                      />
                    </tbody>
                  )}
                </React.Fragment>
              );
            })
          )}
        </table>
      </div>
    </div>
  );
};

// NOTE: SectionedTable is intentionally NOT memoized.
// It needs to re-render on selection change to pass updated rows to children.
// The real optimization is at the row level (MemoizedTableRow, MemoizedDraggableRowInner)
// which only re-render when their specific row's selection state changes.
export default SectionedTable;
