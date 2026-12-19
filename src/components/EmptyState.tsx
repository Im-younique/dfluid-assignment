type EmptyStateProps = { onReset: () => void };

const EmptyState = ({ onReset }: EmptyStateProps) => {
  return (
    <div className="flex min-h-card-min-height flex-col items-center justify-center gap-empty-gap rounded-card bg-card p-card-pad text-center forced-colors:border">
      <p className="text-body">No places match your filters.</p>
      <button
        type="button"
        onClick={onReset}
        className="h-tab-height cursor-pointer rounded-full bg-ink px-tab-x font-exo text-control text-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink forced-colors:border"
      >
        Reset filters
      </button>
    </div>
  );
};

export default EmptyState;
