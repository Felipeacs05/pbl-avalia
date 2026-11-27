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
      className="bg-surface text-on-surface border border-outline border-l-4 border-l-primary p-5 rounded-3xl shadow-sm cursor-pointer hover:border-outline-strong transition-all active:scale-[0.99]"
    >
      <h3 className="text-lg font-bold mb-1.5 tracking-tight text-on-surface leading-snug">
        {problem.title}
      </h3>
      <p className="text-sm text-on-surface-variant mb-4 leading-relaxed">
        {problem.description}
      </p>

      <div className="pt-3 border-t border-outline flex justify-end gap-2">
        <IconButton
          aria-label="Statistics"
          icon={<BarChart3 size={18} />}
          onClick={(e) => {
            e.stopPropagation();
            onViewStats?.();
          }}
        />
        <IconButton
          aria-label="Edit problem"
          icon={<Edit size={18} />}
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.();
          }}
        />
        <IconButton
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
