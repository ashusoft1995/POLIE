"use client";
import { motion } from "framer-motion";
import { Clock, FileText, Edit2, Trash2, ChevronRight } from "lucide-react";

export interface Draft {
  id: string;
  title: string;
  formType: string;
  savedAt: string;
  progress: number; // 0-100
  fieldsFilled: number;
  totalFields: number;
  data?: Record<string, any>;
}

interface DraftManagerProps {
  drafts: Draft[];
  onEdit?: (draft: Draft) => void;
  onDelete?: (id: string) => void;
  title?: string;
  emptyMessage?: string;
  maxItems?: number;
}

export default function DraftManager({
  drafts,
  onEdit,
  onDelete,
  title = "Saved Drafts",
  emptyMessage = "No saved drafts",
  maxItems = 3,
}: DraftManagerProps) {
  const displayItems = drafts.slice(0, maxItems);

  if (displayItems.length === 0) {
    return (
      <div className="card p-6 text-center border-dashed border-2 border-[var(--border)]">
        <FileText size={28} className="mx-auto text-[var(--muted)] mb-2 opacity-40" />
        <p className="text-sm text-[var(--slate)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-[var(--navy)] uppercase tracking-wide">
        {title}
      </h3>

      {displayItems.map((draft, idx) => {
        const savedDate = new Date(draft.savedAt);
        const timeAgo = getTimeAgo(savedDate);

        return (
          <motion.div
            key={draft.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="card p-4 border border-[var(--border)] hover:border-[var(--navy)] hover:shadow-md transition-all bg-gradient-to-r from-[var(--surface2)] to-transparent"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText size={18} className="text-blue-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--navy)] truncate">
                    {draft.title}
                  </p>
                  <p className="text-xs text-[var(--slate)] mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      Saved {timeAgo}
                    </span>
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-2 w-full bg-[var(--border)] rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${draft.progress}%` }}
                      className="h-full bg-gradient-to-r from-blue-400 to-blue-600"
                    />
                  </div>

                  <p className="text-[10px] text-[var(--slate)] mt-1">
                    {draft.fieldsFilled} of {draft.totalFields} fields completed ({draft.progress}%)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {onEdit && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onEdit(draft)}
                    className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors"
                    title="Edit Draft"
                  >
                    <Edit2 size={16} />
                  </motion.button>
                )}
                {onDelete && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onDelete(draft.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 transition-colors"
                    title="Delete Draft"
                  >
                    <Trash2 size={16} />
                  </motion.button>
                )}
                <ChevronRight size={16} className="text-[var(--muted)]" />
              </div>
            </div>
          </motion.div>
        );
      })}

      {drafts.length > maxItems && (
        <p className="text-xs text-[var(--slate)] text-center pt-2">
          +{drafts.length - maxItems} more drafts
        </p>
      )}
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
