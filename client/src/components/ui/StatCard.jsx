export default function StatCard({ label, value, delta, deltaType = 'neutral', icon, actionLabel, onAction }) {
  return (
    <div className="stat-card">
      <div className="stat-topline">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <strong>{value}</strong>
      {delta && <small className={`delta delta-${deltaType}`}>{delta}</small>}
      {actionLabel && (
        <button className="text-button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
