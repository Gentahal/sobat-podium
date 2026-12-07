import React from "react";
import Image from "next/image";

/**
 * Avatar Atom Component
 * Props:
 * - src: image URL
 * - alt: image description
 * - size: dimension in px (default: 44)
 * - isOnline: displays green online status dot at bottom-right
 * - className: container class overrides
 */
export default function Avatar({
  src,
  alt = "User Avatar",
  size = 44,
  isOnline = true,
  className = "",
}) {
  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      <div
        className="rounded-full overflow-hidden border-2 border-white shadow-xs bg-gray-100"
        style={{ width: size, height: size }}
      >
        <Image
          src={src || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"}
          alt={alt}
          width={size}
          height={size}
          unoptimized={Boolean(src?.includes("dicebear.com"))}
          className="w-full h-full object-cover"
        />
      </div>
      {isOnline && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#10B981] border-2 border-white"
          title="Online"
        />
      )}
    </div>
  );
}

