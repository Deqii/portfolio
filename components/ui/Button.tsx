import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Variant = "solid" | "line";
type Size = "md" | "sm";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type LinkProps = CommonProps & {
  href: string;
  external?: boolean;
} & Omit<
    ComponentPropsWithoutRef<"a">,
    "href" | "className" | "children"
  >;

type ClickProps = CommonProps &
  Omit<
    ComponentPropsWithoutRef<"button">,
    "className" | "children"
  > & { href?: undefined };

export type ButtonProps = LinkProps | ClickProps;

function classes(variant: Variant, size: Size, className?: string) {
  return ["btn", `btn-${variant}`, size === "sm" ? "btn-sm" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
}

export default function Button(props: ButtonProps) {
  const { variant = "solid", size = "md", className, children } = props;
  const cls = classes(variant, size, className);

  if ("href" in props && props.href) {
    const {
      href,
      external,
      variant: _v,
      size: _s,
      className: _c,
      children: _ch,
      ...rest
    } = props;
    void _v;
    void _s;
    void _c;
    void _ch;
    if (external) {
      return (
        <a href={href} className={cls} target="_blank" rel="noreferrer" {...rest}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    className: _c,
    children: _ch,
    ...rest
  } = props as ClickProps;
  void _v;
  void _s;
  void _c;
  void _ch;

  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}
