export function StatCard({ stats = [] }) {
  return (
    <section className="card stat-card" aria-label="Campus activity summary">
      <div
        className="stat-card__grid"
        style={{ '--stat-cols': Math.max(1, stats.length) }}
      >
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card__cell">
            <span className="stat-card__label">{stat.label}</span>
            <span className="stat-card__value">{stat.value}</span>
            {stat.caption && <span className="stat-card__caption">{stat.caption}</span>}
          </div>
        ))}
      </div>
    </section>
  );
}
