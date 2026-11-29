import React from "react";
import type { Problem } from "../../../types/discipline";
import { IconButton } from "../../ui/IconButton";
import { BarChart3, Edit, Trash2 } from "lucide-react";

// src/components/features/disciplines/ProblemCard.tsx

interface ProblemCardProps {
  problem: Problem;
  onClick?: () => void;
  onViewStats?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ProblemCard({
  problem,
  onClick,
  onViewStats,
  onEdit,
  onDelete,
}: ProblemCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-surface text-on-surface border border-outline border-l-4 border-l-primary p-5 lg:px-6 lg:py-5 rounded-3xl lg:rounded-[20px] shadow-sm cursor-pointer hover:border-outline-strong transition-all active:scale-[0.99] lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[auto_auto] lg:items-center lg:gap-x-6 lg:gap-y-1.5"
    >
      <h3 className="text-lg font-bold mb-1.5 lg:mb-0 tracking-tight text-on-surface leading-snug lg:col-start-1 lg:row-start-1">
        {problem.title}
      </h3>
      <p className="text-sm text-on-surface-variant mb-4 lg:mb-0 leading-relaxed lg:leading-normal lg:col-start-1 lg:row-start-2">
        {problem.description}
      </p>

      <div className="pt-3 border-t border-outline flex justify-end gap-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:pt-0 lg:border-t-0 lg:self-center">
        <IconButton
          desktopTonal
          aria-label="Statistics"
          icon={<BarChart3 size={18} />}
          onClick={(e) => {
            e.stopPropagation();
            onViewStats?.();
          }}
        />
        <IconButton
          desktopTonal
          aria-label="Edit problem"
          icon={<Edit size={18} />}
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.();
          }}
        />
        <IconButton
          desktopTonal
          aria-label="Delete problem"
          icon={<Trash2 size={18} className="text-danger" />}
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
        />
      </div>
    </div>
  );
}
