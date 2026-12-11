export function Avatar({
  name,
  url,
  size = 40,
  ring = false,
}: {
  name: string;
  url?: string | null;
  size?: number;
  ring?: boolean;
}) {
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const ringCls = ring ? "ring-2 ring-ivory ring-offset-2 ring-offset-oxblood" : "";

  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small remote avatars, no optimisation needed
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full object-cover ${ringCls}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-sand font-semibold text-oxblood ${ringCls}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {initials || "?"}
    </span>
  );
}
