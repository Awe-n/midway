"use client";

import Image from "next/image";
import type { GymBrand } from "@/types";

interface GymLogoProps {
  brand: GymBrand;
  size?: number;
  className?: string;
}

const brandToFilename: Record<GymBrand, string> = {
  arkose: "arkose",
  "climbing-district": "climbing-district",
  blockout: "blockout",
  climbup: "climbup",
};

export function GymLogo({ brand, size = 24, className = "" }: GymLogoProps) {
  const filename = brandToFilename[brand];

  return (
    <Image
      src={`/logos/${filename}.svg`}
      alt={`${brand} logo`}
      width={size}
      height={size}
      className={className}
    />
  );
}
