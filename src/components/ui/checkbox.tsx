import React, { useCallback } from "react";
import { cn } from "../../utils/cn";
import type { CheckboxRenderProps } from "../../types";

/**
 * Default checkbox component
 * A simple styled checkbox for row/section selection
 */
export const DefaultCheckbox: React.FC<CheckboxRenderProps> = ({
  isSelected,
  isIndeterminate,
  isDisabled,
  onChange,
  ariaLabel,
}) => {
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isDisabled) {
        onChange();
      }
    },
    [isDisabled, onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!isDisabled) {
          onChange();
        }
      }
    },
    [isDisabled, onChange]
  );

  return (
    <div
      role="checkbox"
      aria-checked={isIndeterminate ? "mixed" : isSelected}
      aria-label={ariaLabel || "Select row"}
      aria-disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex h-5 w-5 items-center justify-center rounded border-2 transition-colors cursor-pointer",
        isDisabled && "opacity-50 cursor-not-allowed",
        isSelected || isIndeterminate
          ? "border-blue-600 bg-blue-600"
          : "border-gray-300 bg-white hover:border-gray-400"
      )}
    >
      {isSelected && !isIndeterminate && (
        <svg
          className="h-3 w-3 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      )}
      {isIndeterminate && (
        <svg
          className="h-3 w-3 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 12h14"
          />
        </svg>
      )}
    </div>
  );
};
