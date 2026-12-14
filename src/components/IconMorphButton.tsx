import type { ReactNode } from "react";

interface IconMorphButtonProps {
  active: boolean;
  defaultIcon: ReactNode;
  activeIcon: ReactNode;
  defaultLabel: string;
  activeLabel: string;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
  type?: "button" | "submit";
}

export function IconMorphButton({
  active,
  defaultIcon,
  activeIcon,
  defaultLabel,
  activeLabel,
  onClick,
  className = "",
  disabled = false,
  ariaLabel,
  type = "button",
}: IconMorphButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? (active ? activeLabel : defaultLabel)}
      className={`pressable inline-flex items-center justify-center gap-2 ${className}`}
    >
      <span className="icon-morph-wrap" aria-hidden="true">
        <span className="icon-morph-layer" data-visible={!active}>
          {defaultIcon}
        </span>
        <span className="icon-morph-layer" data-visible={active}>
          {activeIcon}
        </span>
      </span>
      <span>{active ? activeLabel : defaultLabel}</span>
    </button>
  );
}
