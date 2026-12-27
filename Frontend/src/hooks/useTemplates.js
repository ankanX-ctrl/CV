import { useEffect, useState } from "react";
import { templateService } from "@/services/template.service";
import { TEMPLATE_LIST, TEMPLATE_META } from "@/constants/templates";

export function useTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await templateService.getAll();
        if (!active) return;
        if (Array.isArray(data?.templates) && data.templates.length > 0) {
          const merged = data.templates.map((t) => ({
            ...TEMPLATE_META[t.slug],
            ...t,
          }));
          setTemplates(merged);
          setUsingFallback(false);
        } else {
          setTemplates(TEMPLATE_LIST);
          setUsingFallback(true);
        }
      } catch (err) {
        if (!active) return;
        setError(err);
        setTemplates(TEMPLATE_LIST);
        setUsingFallback(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return { templates, loading, error, usingFallback };
}
