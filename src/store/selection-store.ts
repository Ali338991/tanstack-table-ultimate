import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

/**
 * Table selection store - optimized for per-row subscriptions
 * Stores full row objects but allows per-row boolean subscriptions for performance
 */
interface TableSelectionState {
  // Map of tableId -> Record<rowId, rowData>
  // Stores full row objects for easy access
  selections: Record<string, Record<string, unknown>>;

  // Actions
  toggleRow: <TData>(tableId: string, rowId: string, rowData?: TData) => void;
  setRowSelected: <TData>(
    tableId: string,
    rowId: string,
    selected: boolean,
    rowData?: TData,
  ) => void;
  setMultipleRows: <TData>(
    tableId: string,
    rows: Array<{ id: string; data: TData }>,
    selected: boolean,
  ) => void;
  clearSelection: (tableId: string) => void;
  getSelectedCount: (tableId: string) => number;
  getSelectedIds: (tableId: string) => string[];
  getSelectedRows: <TData>(tableId: string) => TData[];
  isRowSelected: (tableId: string, rowId: string) => boolean;
}

export const useTableSelectionStore = create<TableSelectionState>()(
  subscribeWithSelector((set, get) => ({
    selections: {},

    toggleRow: (tableId, rowId, rowData) => {
      set((state) => {
        const tableSelection = state.selections[tableId] || {};
        const newSelection = { ...tableSelection };

        if (newSelection[rowId]) {
          delete newSelection[rowId];
        } else {
          // Store full row data if provided
          newSelection[rowId] = rowData ?? true;
        }

        return {
          selections: {
            ...state.selections,
            [tableId]: newSelection,
          },
        };
      });
    },

    setRowSelected: (tableId, rowId, selected, rowData) => {
      set((state) => {
        const tableSelection = state.selections[tableId] || {};
        const newSelection = { ...tableSelection };

        if (selected) {
          // Store full row data if provided
          newSelection[rowId] = rowData ?? true;
        } else {
          delete newSelection[rowId];
        }

        return {
          selections: {
            ...state.selections,
            [tableId]: newSelection,
          },
        };
      });
    },

    setMultipleRows: (tableId, rows, selected) => {
      set((state) => {
        const tableSelection = state.selections[tableId] || {};
        const newSelection = { ...tableSelection };

        for (const { id, data } of rows) {
          if (selected) {
            newSelection[id] = data;
          } else {
            delete newSelection[id];
          }
        }

        return {
          selections: {
            ...state.selections,
            [tableId]: newSelection,
          },
        };
      });
    },

    clearSelection: (tableId) => {
      set((state) => ({
        selections: {
          ...state.selections,
          [tableId]: {},
        },
      }));
    },

    getSelectedCount: (tableId) => {
      const tableSelection = get().selections[tableId] || {};
      return Object.keys(tableSelection).length;
    },

    getSelectedIds: (tableId) => {
      const tableSelection = get().selections[tableId] || {};
      return Object.keys(tableSelection);
    },

    getSelectedRows: (tableId) => {
      const tableSelection = get().selections[tableId] || {};
      return Object.values(tableSelection).filter(
        (row): row is unknown => row !== true && row !== false,
      ) as never;
    },

    isRowSelected: (tableId, rowId) => {
      const tableSelection = get().selections[tableId] || {};
      return !!tableSelection[rowId];
    },
  })),
);

/**
 * Hook to check if a specific row is selected
 * Only re-renders when THIS row's selection changes
 */
export function useIsRowSelected(tableId: string, rowId: string): boolean {
  return useTableSelectionStore((state) => !!state.selections[tableId]?.[rowId]);
}

/**
 * Hook to get selected count for a table
 * Returns a primitive number - no infinite loop issues
 */
export function useSelectedCount(tableId: string): number {
  return useTableSelectionStore((state) => Object.keys(state.selections[tableId] || {}).length);
}

/**
 * Hook to get all selected IDs for a table
 * Uses useShallow to prevent infinite loops from new array references
 */
export function useSelectedIds(tableId: string): string[] {
  return useTableSelectionStore(
    useShallow((state) => Object.keys(state.selections[tableId] || {})),
  );
}

/**
 * Hook to get all selected rows (full objects) for a table
 * Uses useShallow to prevent infinite loops from new array references
 */
export function useSelectedRows<T>(tableId: string): T[] {
  return useTableSelectionStore(
    useShallow((state) => {
      const tableSelection = state.selections[tableId] || {};
      return Object.values(tableSelection).filter(
        (row): row is T => row !== true && row !== false,
      ) as T[];
    }),
  );
}

/**
 * Get selection actions directly (stable references - no re-renders)
 */
export const selectionActions = {
  toggleRow: <TData>(tableId: string, rowId: string, rowData?: TData) =>
    useTableSelectionStore.getState().toggleRow(tableId, rowId, rowData),
  setRowSelected: <TData>(tableId: string, rowId: string, selected: boolean, rowData?: TData) =>
    useTableSelectionStore.getState().setRowSelected(tableId, rowId, selected, rowData),
  setMultipleRows: <TData>(
    tableId: string,
    rows: Array<{ id: string; data: TData }>,
    selected: boolean,
  ) => useTableSelectionStore.getState().setMultipleRows(tableId, rows, selected),
  clearSelection: (tableId: string) => useTableSelectionStore.getState().clearSelection(tableId),
  getSelectedCount: (tableId: string) =>
    useTableSelectionStore.getState().getSelectedCount(tableId),
  getSelectedIds: (tableId: string) => useTableSelectionStore.getState().getSelectedIds(tableId),
  getSelectedRows: <TData>(tableId: string) =>
    useTableSelectionStore.getState().getSelectedRows(tableId) as TData[],
  isRowSelected: (tableId: string, rowId: string) =>
    useTableSelectionStore.getState().isRowSelected(tableId, rowId),
};
