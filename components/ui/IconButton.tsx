import type { ComponentPropsWithoutRef } from "react";

type IconButtonProps = ComponentPropsWithoutRef<"button"> & {
  bordered?: boolean;
};

export default function IconButton({
  bordered = false,
  className,
  children,
  type = "button",
  ...rest
}: IconButtonProps) {
  const cls = ["icon-btn", bordered ? "bd" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
