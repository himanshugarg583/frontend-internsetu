import Image from "next/image";

export const BRAND_NAME = "Infovance Technology";

/** Infovance "iv" symbol + wordmark. Use `light` on dark backgrounds. */
export function BrandMark({ light = false, size = 32, showText = true, className = "" }: { light?: boolean; size?: number; showText?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Image src="/brand/symbol.png" alt={showText ? "" : BRAND_NAME} width={size} height={size} priority className="shrink-0" />
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={`text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
            info<span className={light ? "text-cyan-300" : "text-violet-600"}>vance</span>
          </span>
          <span className={`mt-0.5 text-[9px] font-semibold uppercase tracking-[0.3em] ${light ? "text-slate-400" : "text-slate-500"}`}>Technology</span>
        </span>
      )}
    </span>
  );
}
