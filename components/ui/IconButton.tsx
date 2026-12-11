import type { ComponentPropsWithoutRef, Ref } from "react";

type IconButtonProps = ComponentPropsWithoutRef<"button"> & {
  bordered?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

export default function IconButton({
  bordered = false,
  className,
  children,
  type = "button",
  ref,
  ...rest
}: IconButtonProps) {
  const cls = ["icon-btn", bordered ? "bd" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button ref={ref} type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
