import { useEffect, useState } from 'react'

type Task = {
  id: number
  title: string
  completed: boolean
  priority: string
  due_date: string | null
}

function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')

    async function fetchTasks() {
      try {
        const response = await fetch(
          'http://localhost:3000/api/tasks',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          console.error('Failed to fetch tasks:', response.status)
          return
        }

        const data = await response.json()

        if (Array.isArray(data)) {
          setTasks(data)
        }
      } catch (error) {
        console.error('Error fetching tasks:', error)
      }
    }

    fetchTasks()
  }, [])

  async function addTask() {
    if (newTask.trim() === '') {
      return
    }

    const token = localStorage.getItem('token')

    try {
      const response = await fetch(
        'http://localhost:3000/api/tasks',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: newTask.trim(),
            priority,
            due_date: dueDate || null
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        console.error('Failed to add task:', data)
        return
      }

      setTasks((currentTasks) => [...currentTasks, data])

      setNewTask('')
      setPriority('Medium')
      setDueDate('')
    } catch (error) {
      console.error('Error adding task:', error)
    }
  }

  async function toggleTask(id: number) {
    const task = tasks.find(
      (task) => task.id === id
    )

    if (!task) {
      return
    }

    const token = localStorage.getItem('token')

    try {
      const response = await fetch(
        `http://localhost:3000/api/tasks/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            completed: !task.completed
          })
        }
      )

      const updatedTask = await response.json()

      if (!response.ok) {
        console.error(
          'Failed to update task:',
          updatedTask
        )
        return
      }

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === id ? updatedTask : task
        )
      )
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  async function deleteTask(id: number) {
    const token = localStorage.getItem('token')

    try {
      const response = await fetch(
        `http://localhost:3000/api/tasks/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        const data = await response.json()
        console.error(
          'Failed to delete task:',
          data
        )
        return
      }

      setTasks((currentTasks) =>
        currentTasks.filter(
          (task) => task.id !== id
        )
      )
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  function getDueStatus(date: string | null) {
    if (!date) {
      return null
    }

    const today = new Date()
    const due = new Date(date)

    today.setHours(0, 0, 0, 0)
    due.setHours(0, 0, 0, 0)

    const difference = Math.ceil(
      (due.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    )

    if (difference < 0) {
      return 'Overdue'
    }

    if (difference === 0) {
      return 'Due today'
    }

    if (difference === 1) {
      return 'Due tomorrow'
    }

    return `${difference} days left`
  }

  function formatDate(date: string | null) {
    if (!date) {
      return ''
    }

    const parts = date.split('-')

    if (parts.length !== 3) {
      return date
    }

    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }

  return (
    <div>

      <div className="add-task">

        <input
          type="text"
          placeholder="Enter a new task..."
          value={newTask}
          onChange={(event) =>
            setNewTask(event.target.value)
          }
        />

        <select
          value={priority}
          onChange={(event) =>
            setPriority(event.target.value)
          }
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(event) =>
            setDueDate(event.target.value)
          }
        />

        <button onClick={addTask}>
          Add Task
        </button>

      </div>

      <div className="tasks">

        {tasks.map((task) => (

          <div
            key={task.id}
            className={`task ${
              task.completed ? 'completed' : ''
            }`}
          >

            <input
              type="checkbox"
              checked={task.completed}
              onChange={() =>
                toggleTask(task.id)
              }
            />

            <div className="task-content">

              <span className="task-title">
                {task.title}
              </span>

              <div className="task-meta">

                <span
                  className={`priority ${task.priority.toLowerCase()}`}
                >
                  {task.priority} Priority
                </span>

                {task.due_date && (
                  <>
                    <span>
                      Due: {formatDate(task.due_date)}
                    </span>

                    <span>
                      {getDueStatus(task.due_date)}
                    </span>
                  </>
                )}

              </div>

            </div>

            <button
              className="delete-button"
              onClick={() =>
                deleteTask(task.id)
              }
            >
              Delete
            </button>

          </div>

        ))}

      </div>

    </div>
  )
}

export default TaskList