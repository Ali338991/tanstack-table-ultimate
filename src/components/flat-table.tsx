import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import { cn } from "../utils/cn";
import SkeletonRows from "./skeleton-rows";
import TableHeader from "./table-header";
import TableRows from "./table-rows";
import type { FlatTableProps } from "../types";

/**
 * Flat table component - renders table without sections
 */
const FlatTable = <TData extends Record<string, unknown>, TValue = unknown>({
  table,
  columns,
  isLoading,
  isDragEnabled,
  isDragDisabled,
  showDragIcon,
  showDivider,
  outerShadow,
  headerClassName,
  cellClassName,
  isSmallScreen,
  getRowClassNames,
  onDragEndHandler,
  SkeletonComponent,
}: FlatTableProps<TData, TValue>) => {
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
          ) : isDragEnabled ? (
            <DragDropContext onDragEnd={onDragEndHandler}>
              <Droppable droppableId="table">
                {(provided) => (
                  <tbody {...provided.droppableProps} ref={provided.innerRef}>
                    <TableRows
                      rows={table.getRowModel().rows}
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
                rows={table.getRowModel().rows}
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
        </table>
      </div>
    </div>
  );
};

export default FlatTable;
