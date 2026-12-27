import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import ResumeThumbnail from "@/components/templates/ResumeThumbnail";
import Badge from "@/components/ui/Badge";
import Dropdown, { DropdownDivider, DropdownItem } from "@/components/ui/Dropdown";
import { TEMPLATE_META } from "@/constants/templates";
import { calculateResumeCompleteness, formatRelativeTime } from "@/utils/format";

export default function ResumeCard({
  resume,
  index = 0,
  onRename,
  onDuplicate,
  onDelete,
  onExportPDF,
  onExportDOCX,
}) {
  const tpl = TEMPLATE_META[resume.templateId] || TEMPLATE_META.modern;
  const completeness = calculateResumeCompleteness(resume);
  const isCompleted = resume.status === "completed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.24) }}
      className="group rounded-xl border border-line bg-surface-elevated overflow-hidden hover:border-line-strong hover:shadow-soft transition-all flex flex-col"
    >
      {/* Thumbnail Preview */}
      <Link
        to={`/resumes/${resume._id}/edit`}
        className="relative block bg-surface-muted/60 p-3.5 border-b border-line overflow-hidden"
      >
        <div className="mx-auto max-w-[180px] rounded-md overflow-hidden shadow-sm ring-1 ring-slate-900/10 transition-transform duration-300 group-hover:scale-[1.03]">
          <ResumeThumbnail resume={resume} aspectClass="aspect-[210/250]" />
        </div>

        {/* Hover Quick Overlay */}
        <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 text-white px-3 py-1.5 text-xs font-medium shadow-lg">
            <Edit3 className="h-3.5 w-3.5" />
            Open Editor
          </span>
        </div>

        {resume.isSample && (
          <span className="absolute top-2.5 left-2.5 rounded-md bg-slate-900/80 text-white px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
            Sample
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/resumes/${resume._id}/edit`}
            className="text-sm font-semibold text-ink hover:text-brand-600 dark:hover:text-brand-400 transition-colors truncate"
            title={resume.title}
          >
            {resume.title || "Untitled Resume"}
          </Link>

          <Dropdown
            align="right"
            widthClass="w-44"
            trigger={
              <button
                type="button"
                className="p-1 -mr-1 rounded-md text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors btn-focus"
                aria-label="Resume actions"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            }
          >
            <DropdownItem
              icon={<Edit3 className="h-3.5 w-3.5" />}
              onClick={() => onRename(resume, "open")}
            >
              Edit resume
            </DropdownItem>
            <DropdownItem
              icon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => onRename(resume, "preview")}
            >
              Preview & print
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              icon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onRename(resume, "rename")}
            >
              Rename
            </DropdownItem>
            <DropdownItem
              icon={<Copy className="h-3.5 w-3.5" />}
              onClick={() => onDuplicate(resume)}
            >
              Duplicate
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() => onExportPDF(resume)}
            >
              Download PDF
            </DropdownItem>
            <DropdownItem
              icon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => onExportDOCX(resume)}
            >
              Download DOCX
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              danger
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => onDelete(resume)}
            >
              Delete
            </DropdownItem>
          </Dropdown>
        </div>

        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <Badge variant={isCompleted ? "success" : "warning"} dot>
            {isCompleted ? "Completed" : "Draft"}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: tpl.accent }}
            />
            {tpl.name}
          </span>
        </div>

        {/* Completeness Bar */}
        <div className="mt-3.5 space-y-1">
          <div className="flex items-center justify-between text-[10.5px]">
            <span className="text-ink-muted">Completeness</span>
            <span className="font-semibold text-ink-secondary">{completeness}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${completeness}%`,
                backgroundColor: completeness >= 80 ? "#10b981" : tpl.accent,
              }}
            />
          </div>
        </div>

        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
          <span>Updated {formatRelativeTime(resume.updatedAt)}</span>
          <Link
            to={`/resumes/${resume._id}/preview`}
            className="font-medium text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
          >
            <Eye className="h-3 w-3" />
            Preview
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
