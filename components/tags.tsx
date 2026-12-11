import { IconCheck } from "./icons";

// Read-only tag list. Tags in `highlight` are shown as matches (filled + ✓, never colour alone).
export function Tags({
  items,
  highlight = [],
  onDark = false,
  matchLabel = "match",
}: {
  items: string[];
  highlight?: string[];
  onDark?: boolean;
  matchLabel?: string;
}) {
  if (items.length === 0) return <span className={`text-sm ${onDark ? "text-sand" : "text-muted"}`}>None yet</span>;
  // Matches first so the eye lands on them.
  const sorted = [...items].sort((a, b) => Number(highlight.includes(b)) - Number(highlight.includes(a)));
  return (
    <ul className="flex flex-wrap gap-1.5">
      {sorted.map((t) => {
        const hit = highlight.includes(t);
        const cls = onDark
          ? hit
            ? "bg-ivory text-oxblood border-ivory font-medium"
            : "border-ivory/35 text-ivory"
          : hit
            ? "bg-oxblood text-ivory border-oxblood font-medium"
            : "border-line text-charcoal bg-paper/60";
        return (
          <li key={t} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${cls}`}>
            {hit && <IconCheck />}
            {t}
            {hit && <span className="sr-only"> ({matchLabel})</span>}
          </li>
        );
      })}
    </ul>
  );
}

// Multi-select tag picker built from plain checkboxes, so it works without JavaScript.
// Submits every checked value under `name`.
export function TagPicker({
  name,
  options,
  selected = [],
}: {
  name: string;
  options: readonly string[];
  selected?: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <label key={opt} className="cursor-pointer">
          <input
            type="checkbox"
            name={name}
            value={opt}
            defaultChecked={selected.includes(opt)}
            className="peer sr-only"
          />
          <span className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm text-charcoal transition select-none peer-checked:border-oxblood peer-checked:bg-oxblood peer-checked:text-ivory peer-checked:before:content-['✓'] peer-checked:before:text-xs peer-focus-visible:ring-4 peer-focus-visible:ring-wine/30 hover:border-wine active:scale-95">
            {opt}
          </span>
        </label>
      ))}
    </div>
  );
}
