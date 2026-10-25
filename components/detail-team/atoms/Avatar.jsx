import Image from "next/image";
import { CheckCircle2 } from "lucide-react";

export default function Avatar({ src, alt = "Avatar", verified = true, size = 48 }) {
  return (
    <div className="relative">
      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm bg-gray-200">
        <Image
          src={src}
          alt={alt}
          width={size}
          height={size}
          className="object-cover w-full h-full"
        />
      </div>
      {verified && (
        <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
          <CheckCircle2 className="w-4 h-4 text-[#D89201]" />
        </div>
      )}
    </div>
  );
}
