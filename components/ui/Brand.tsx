interface BrandProps {
  name: string;
  suffix?: string;
}

export default function Brand({ name, suffix }: BrandProps) {
  return (
    <span className="brand">
      {name}
      {suffix ? <i>{suffix}</i> : null}
    </span>
  );
}
