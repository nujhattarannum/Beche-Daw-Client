import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  label?: string;
  fullScreen?: boolean;
}

export default function LoadingSpinner({
  label = "Loading...",
  fullScreen = false,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        fullScreen
          ? "flex min-h-[70vh] w-full flex-col items-center justify-center gap-3 px-4"
          : "flex w-full flex-col items-center justify-center gap-2.5 py-12 px-4"
      }
    >
      <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}