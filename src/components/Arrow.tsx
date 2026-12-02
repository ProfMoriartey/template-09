import { cx } from "~/lib/cx";

/** A right-pointing arrow drawn as one stroke, sized to the text around it. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      className={cx("arrow", className)}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 8h11M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
