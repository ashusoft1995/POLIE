"use client";
import { Edit2, Trash2, Clock } from "lucide-react";

export interface Draft {
  id: string;
  title: string;
  formType: string;
  savedAt: string;
  progress: number;
  fieldsFilled: number;
  totalFields: number;
  data?: Record<string, any>;
}

interface Props {
  drafts: Draft[];
  onEdit?: (d: Draft) => void;
  onDelete?: (id: string) => void;
  title?: string;
  emptyMessage?: string;
  maxItems?: number;
}

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function DraftManager({ drafts, onEdit, onDelete, emptyMessage = "No drafts saved", maxItems = 5 }: Props) {
  const display = drafts.slice(0, maxItems);

  if (!drafts.length) return (
    <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>{emptyMessage}</div>
  );

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "var(--surface2)", borderBottom: "1px solid var(--border)" }}>
              {["Draft Title", "Type", "Progress", "Last Saved", "Actions"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide whitespace-nowrap"
                  style={{ color: "var(--slate)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
            {display.map(d => (
              <tr key={d.id} className="transition-colors"
                style={{ backgroundColor: "var(--card-bg)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--surface2)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "var(--card-bg)")}>
                <td className="px-4 py-3 font-medium max-w-[180px] truncate" style={{ color: "var(--navy)" }}>{d.title}</td>
                <td className="px-4 py-3">
                  <span className="badge badge-blue text-[11px]">{d.formType.replace(/_/g, " ")}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 min-w-[100px]">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--border)" }}>
                      <div className="h-full rounded-full" style={{ width: `${d.progress}%`, backgroundColor: "var(--green)" }} />
                    </div>
                    <span className="text-[11px] font-semibold shrink-0" style={{ color: "var(--slate)" }}>
                      {d.fieldsFilled}/{d.totalFields}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--slate)" }}>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {timeAgo(new Date(d.savedAt))}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    {onEdit && (
                      <button onClick={() => onEdit(d)} title="Continue draft"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-blue-100 text-blue-600 text-xs font-semibold transition-colors">
                        <Edit2 size={14} />
                        Continue
                      </button>
                    )}
                    {onDelete && (
                      <button onClick={() => onDelete(d.id)} title="Delete"
                        className="p-1.5 rounded-lg hover:bg-red-100 text-red-600 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {drafts.length > maxItems && (
        <div className="px-4 py-2.5 border-t text-xs" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
          +{drafts.length - maxItems} more drafts
        </div>
      )}
    </div>
  );
}
