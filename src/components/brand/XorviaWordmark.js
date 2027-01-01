import Image from "next/image";

export default function XorviaWordmark({ size = 32, className = "", tone = "default" }) {
  return (
    <span className={`xorvia-wordmark inline-flex shrink-0 items-center gap-0.5 ${tone === "on-dark" ? "xorvia-wordmark--on-dark" : ""} ${className}`}>
      <Image
        src="/images/logo-mark.png"
        alt="X"
        width={size}
        height={size}
        priority
        className="shrink-0 object-contain"
        style={{ width: size, height: "auto" }}
      />
      <span className="xorvia-wordmark-text font-bold leading-none tracking-tight text-[color:var(--brand-foreground)]">
        orvia
      </span>
    </span>
  );
}
