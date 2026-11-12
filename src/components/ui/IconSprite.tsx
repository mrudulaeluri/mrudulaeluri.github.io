import { icons } from "@/data/generated/icons";
import type { Tech } from "@/data/tech";

/** True when the catalog entry has an icon in the generated subset. */
export function iconKeyFor(tech?: Tech): string | undefined {
  return tech?.icon && icons[tech.icon] ? tech.icon : undefined;
}

/**
 * Every brand icon the site uses, defined once as SVG symbols. Rendered server
 * side on pages that show tech icons; chips reference symbols with <use>.
 */
export function IconSprite() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        {Object.entries(icons).map(([key, icon]) => (
          <symbol key={key} id={`si-${key}`} viewBox="0 0 24 24">
            <path d={icon.path} />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}
