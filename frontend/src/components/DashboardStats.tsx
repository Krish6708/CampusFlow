import { useEffect, useState } from 'react'

type Stats = {
  totalTasks: number
  completedTasks: number
  upcomingDeadlines: number
}

function DashboardStats() {

  const [stats, setStats] = useState<Stats>({
    totalTasks: 0,
    completedTasks: 0,
    upcomingDeadlines: 0
  })

  useEffect(() => {

    const token = localStorage.getItem('token')

    fetch('http://localhost:3000/api/stats', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => response.json())
      .then((data) => {
        setStats(data)
      })

  }, [])

  return (
    <div className="stats">

      <div className="stat-card">
        <span>Total Tasks</span>
        <strong>{stats.totalTasks}</strong>
      </div>

      <div className="stat-card">
        <span>Completed</span>
        <strong>{stats.completedTasks}</strong>
      </div>

      <div className="stat-card">
        <span>Upcoming Deadlines</span>
        <strong>{stats.upcomingDeadlines}</strong>
      </div>

    </div>
  )
}

export default DashboardStats