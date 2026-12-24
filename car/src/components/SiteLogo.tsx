import Image from "next/image";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";

type Props = {
  href?: string;
  className?: string;
  heightClass?: string;
};

export function SiteLogo({
  href = "/",
  className = "",
  heightClass = "h-9",
}: Props) {
  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 items-center transition-opacity hover:opacity-90 ${className}`}
    >
      <Image
        src="/logo.png"
        alt={BRAND_NAME}
        width={180}
        height={52}
        priority
        className={`${heightClass} w-auto max-w-[min(42vw,180px)] object-contain object-left`}
      />
    </Link>
  );
}