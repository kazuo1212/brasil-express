import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LOGO_WIDTH = 1218;
const LOGO_HEIGHT = 205;

interface LogoProps {
  className?: string;
  height?: number;
  href?: string | null;
  priority?: boolean;
  /** Remove o fundo preto da logo em áreas escuras */
  onDark?: boolean;
}

export function Logo({
  className,
  height = 40,
  href = "/",
  priority = false,
  onDark = false,
}: LogoProps) {
  const image = (
    <Image
      src="/logo.png"
      alt="Brasil Express"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      priority={priority}
      className={cn(
        "w-auto object-contain",
        onDark && "mix-blend-lighten",
        className,
      )}
      style={{ height }}
    />
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0 items-center">
        {image}
      </Link>
    );
  }

  return image;
}
