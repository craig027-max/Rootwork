import { Skeleton } from './components/Skeleton';
import { Card } from './components/Card';

/** Roster placeholder while auth or entitlement is still settling. */
export function ParentDashboardSkeleton() {
  return (
    <div
      className="ww-stack ww-parent-dashboard"
      data-screen="parent-dashboard-loading"
      style={{ maxWidth: 760, margin: '0 auto' }}
      aria-busy="true"
      aria-label="Loading parent dashboard"
    >
      <div>
        <Skeleton className="ww-skel-line sm" />
        <Skeleton className="ww-skel-line lg" style={{ marginTop: 10 }} />
      </div>
      {[0, 1].map((i) => (
        <Card key={i} className="ww-student-card ww-stack">
          <div className="ww-row ww-student-card__identity">
            <Skeleton className="ww-skel-avatar" />
            <div style={{ flex: 1 }}>
              <Skeleton className="ww-skel-line md" />
              <Skeleton className="ww-skel-line xs" style={{ marginTop: 8 }} />
            </div>
          </div>
          <div className="ww-student-card__actions">
            <Skeleton className="ww-skel-btn sm" />
            <Skeleton className="ww-skel-btn sm ghost" />
            <Skeleton className="ww-skel-btn sm ghost" />
          </div>
        </Card>
      ))}
    </div>
  );
}