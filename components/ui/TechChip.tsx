import type { ComponentType, ReactNode } from "react";

export interface TechIconProps {
  size?: number;
  color?: string;
}

interface TechChipProps {
  label: ReactNode;
  icon?: ComponentType<TechIconProps> | null;
  iconSrc?: string;
  className?: string;
}

export default function TechChip({
  label,
  icon: Icon,
  iconSrc,
  className,
}: TechChipProps) {
  return (
    <span className={["tech", className ?? ""].filter(Boolean).join(" ")}>
      {Icon ? (
        <Icon size={14} color="currentColor" />
      ) : iconSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={iconSrc} alt="" width={14} height={14} />
      ) : null}
      <span>{label}</span>
    </span>
  );
}
