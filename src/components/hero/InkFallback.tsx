import InkRidge from "@/components/InkRidge";

// Static ink-wash scene for browsers without WebGL: a red sun setting behind
// three layers of SVG ridges. Same composition as the live painting.
export default function InkFallback({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="absolute top-[40%] right-[12%] aspect-square w-[22vw] max-w-[230px] min-w-[120px] rounded-full bg-seal opacity-90 blur-[0.5px]" />
      <InkRidge className="absolute bottom-[20%] left-0 h-[34%] w-full" seed={3} peaks={6} tone={0.35} />
      <InkRidge className="absolute bottom-[6%] left-0 h-[32%] w-full" seed={8} peaks={8} tone={0.6} />
      <InkRidge className="absolute -bottom-[2%] left-0 h-[26%] w-full" seed={13} peaks={11} tone={0.9} />
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-paper/80 to-transparent" />
    </div>
  );
}
