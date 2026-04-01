/** Win2000-style loading skeleton */
export function DashboardSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-busy="true" aria-label="Loading dashboard">
      {[0, 1].map((col) => (
        <div key={col} className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="win-panel p-0">
              <div
                className="win-titlebar"
                style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)', height: 24 }}
              />
              <div className="p-3 space-y-2">
                <div className="win-inset" style={{ height: 12, width: '40%', background: '#c8c4bc' }} />
                <div className="win-inset" style={{ height: 60, background: '#c8c4bc' }} />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
