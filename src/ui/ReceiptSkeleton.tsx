import { Card } from './components/Card';
import { Button } from './components/Button';
import { Skeleton } from './components/Skeleton';

/** Placeholder matching ReceiptPanel layout so the dashboard does not jump. */
export function ReceiptSkeleton({ onRetry }: { onRetry?: () => void } = {}) {
  const rows = 8;
  return (
    <Card className="ww-stack" data-screen="receipt-pending" aria-busy="true">
      <p className="ww-sr" role="status">
        Payment received. Loading your receipt.
      </p>
      <div>
        <Skeleton className="ww-skel-line sm" />
        <Skeleton className="ww-skel-line lg" style={{ marginTop: 10 }} />
      </div>
      <div className="ww-receipt ww-receipt--skel">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="ww-receipt-skel-row">
            <Skeleton className="ww-skel-line xs" />
            <Skeleton className="ww-skel-line md" />
          </div>
        ))}
      </div>
      <Skeleton className="ww-skel-line sm" />
      <Skeleton className="ww-skel-input" />
      <div className="ww-receipt-actions">
        <Skeleton className="ww-skel-btn" />
        <Skeleton className="ww-skel-btn ghost" />
      </div>
      {onRetry ? (
        <Button type="button" onClick={onRetry}>
          Check again
        </Button>
      ) : null}
    </Card>
  );
}