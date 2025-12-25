import React from "react";
import { cn } from "../../utils/cn";
import type { SkeletonRenderProps } from "../../types";

/**
 * Default skeleton loading component
 * A simple animated placeholder for loading states
 */
export const DefaultSkeleton: React.FC<SkeletonRenderProps> = ({ className }) => {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200",
        className
      )}
    />
  );
};
