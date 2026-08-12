import { useEffect, useState } from 'react'

type Deadline = {
  id: number
  title: string
  course: string
  due_date: string
  type: string
}

function DeadlineList() {
  const [deadlines, setDeadlines] = useState<Deadline[]>([])

  useEffect(() => {
    const token = localStorage.getItem('token')

    async function fetchDeadlines() {
      try {
        const response = await fetch(
          'http://localhost:3000/api/deadlines',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          console.error(
            'Failed to fetch deadlines:',
            response.status
          )
          return
        }

        const data = await response.json()

        if (Array.isArray(data)) {
          setDeadlines(data)
        }
      } catch (error) {
        console.error(
          'Error fetching deadlines:',
          error
        )
      }
    }

    fetchDeadlines()
  }, [])

  function getDaysLeft(date: string) {
    const today = new Date()
    const due = new Date(date)

    today.setHours(0, 0, 0, 0)
    due.setHours(0, 0, 0, 0)

    const difference =
      due.getTime() - today.getTime()

    return Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    )
  }

  function formatDate(date: string) {
    const parts = date.split('-')

    if (parts.length !== 3) {
      return date
    }

    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }

  return (
    <section className="deadlines-section">

      <div className="section-header">
        <div>
          <h2>Upcoming Deadlines</h2>

          <p>
            Stay ahead of your academic schedule
          </p>
        </div>
      </div>

      <div className="deadline-list">

        {deadlines.map((deadline) => {

          const daysLeft =
            getDaysLeft(deadline.due_date)

          return (
            <div
              className="deadline"
              key={deadline.id}
            >

              <div className="deadline-info">

                <h3>
                  {deadline.title}
                </h3>

                <p>
                  {deadline.course} · {deadline.type}
                </p>

              </div>

              <div className="deadline-date">

                <strong>
                  {daysLeft < 0
                    ? 'Overdue'
                    : daysLeft === 0
                    ? 'Due today'
                    : daysLeft === 1
                    ? 'Due tomorrow'
                    : `${daysLeft} days left`}
                </strong>

                <span>
                  {formatDate(deadline.due_date)}
                </span>

              </div>

            </div>
          )
        })}

      </div>

    </section>
  )
}

export default DeadlineList