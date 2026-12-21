"use client";

import Image from "next/image";

export function WijhaLoader({
  size = 80,
  label = "Loading",
  fullScreen = false,
}: {
  size?: number;
  label?: string;
  fullScreen?: boolean;
}) {
  const content = (
    <div
      className="wijha-loader"
      role="status"
      aria-live="polite"
      style={{ width: size, height: size }}
    >
      <span className="wijha-loader-glow" />
      <span className="wijha-loader-arc wijha-loader-arc-outer" />
      <span className="wijha-loader-arc wijha-loader-arc-inner" />
      <Image src="/wijha-icon.png" alt="" width={size} height={size} />
      <span className="wijha-loader-needle" />
      <span className="sr-only">{label}</span>
    </div>
  );

  return fullScreen ? (
    <div className="wijha-loader-screen">{content}</div>
  ) : (
    content
  );
}
