type StatCardProps = {
  number: number
  label: string
}

function StatCard({ number, label }: StatCardProps) {
  return (
    <div className="stat-card">
      <h3>{number}</h3>
      <p>{label}</p>
    </div>
  )
}

export default StatCard