import Link from "next/link";

type BrandLogoProps = {
  href: string;
  label: string;
};

export function BrandLogo({ href, label }: BrandLogoProps) {
  return (
    <Link href={href} className="text-2xl font-bold tracking-tight text-brand-primary">
      {label}
    </Link>
  );
}
