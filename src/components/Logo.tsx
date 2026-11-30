import Image from "next/image";
import Link from "next/link";

export function Logo({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center ${className}`}>
      <span
        className={`inline-flex items-center rounded-lg px-1.5 py-1 ${
          dark ? "bg-white" : ""
        }`}
      >
        <Image
          src="/wirra-logo.webp"
          alt="WIRRA"
          width={1774}
          height={887}
          priority
          className="h-8 w-auto sm:h-9"
        />
      </span>
    </Link>
  );
}
