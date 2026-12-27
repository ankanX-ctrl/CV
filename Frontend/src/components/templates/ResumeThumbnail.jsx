import { useEffect, useRef, useState } from "react";
import ResumeRenderer from "./ResumeRenderer";
import { cn } from "@/utils/cn";

/**
 * Renders an exact A4 resume scaled crisply to fit its container width.
 */
export default function ResumeThumbnail({
  resume,
  templateId,
  accentColor,
  className,
  aspectClass = "aspect-[210/297]",
}) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / 794);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden bg-white select-none",
        aspectClass,
        className
      )}
    >
      <div
        className="absolute top-0 left-0 origin-top-left pointer-events-none"
        style={{
          width: "794px",
          minHeight: "1123px",
          transform: `scale(${scale})`,
        }}
      >
        <ResumeRenderer
          resume={resume}
          templateId={templateId}
          accentColor={accentColor}
        />
      </div>
    </div>
  );
}
