/**
 * A brand icon referenced from the IconSprite rendered once per page, or a
 * lettermark when there is no icon. Carries no icon data itself, so client
 * components can use it without shipping the icon set.
 */
export function TechIcon({ iconKey, label, size = 14 }: { iconKey?: string; label: string; size?: number }) {
  if (iconKey) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0" fill="currentColor">
        <use href={`#si-${iconKey}`} />
      </svg>
    );
  }
  const letters = label
    .replace(/[[\]]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-[3px] border border-current font-mono font-medium leading-none opacity-80"
      style={{ width: size, height: size, fontSize: Math.max(6, size * 0.5) }}
    >
      {letters || "#"}
    </span>
  );
}
