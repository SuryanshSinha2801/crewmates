// Read-only tag list. Tags in `highlight` are shown as matches.
export function Tags({
  items,
  highlight = [],
}: {
  items: string[];
  highlight?: string[];
}) {
  if (items.length === 0) return <span className="text-sm text-slate-400">None yet</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => {
        const hit = highlight.includes(t);
        return (
          <li
            key={t}
            className={
              hit
                ? "rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                : "rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700"
            }
          >
            {hit && <span aria-hidden>✓ </span>}
            {t}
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
          <span className="inline-block rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 transition select-none peer-checked:border-indigo-600 peer-checked:bg-indigo-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400 hover:border-indigo-400">
            {opt}
          </span>
        </label>
      ))}
    </div>
  );
}
