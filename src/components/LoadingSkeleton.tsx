type LoadingSkeletonProps = {
  count?: number;
  className?: string;
};

export function LoadingSkeleton({
  count = 3,
  className = "h-72",
}: LoadingSkeletonProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Memuat data">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`${className} animate-pulse rounded-md border border-neutral-200 bg-neutral-100`}
        />
      ))}
    </div>
  );
}
