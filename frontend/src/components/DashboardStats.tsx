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

    async function fetchStats() {
      try {
        const response = await fetch(
          'http://localhost:3000/api/stats',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          console.error(
            'Failed to fetch stats:',
            response.status
          )
          return
        }

        const data = await response.json()

        setStats({
          totalTasks: Number(data.totalTasks) || 0,
          completedTasks: Number(data.completedTasks) || 0,
          upcomingDeadlines:
            Number(data.upcomingDeadlines) || 0
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      }
    }

    fetchStats()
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