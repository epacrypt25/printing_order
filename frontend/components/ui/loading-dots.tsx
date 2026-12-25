type LoadingDotsProps = {
  label?: string;
  className?: string;
};

export function LoadingDots({ label = "Memuat", className = "" }: LoadingDotsProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} role="status" aria-label={label}>
      <span className="loading-dot [animation-delay:-0.3s]" />
      <span className="loading-dot [animation-delay:-0.15s]" />
      <span className="loading-dot" />
    </span>
  );
}
