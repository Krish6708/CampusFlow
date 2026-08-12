import './App.css'

import { useState } from 'react'
import Login from './components/Login'
import Register from './components/Register'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import TaskList from './components/TaskList'
import Courses from './components/Courses'
import DeadlineList from './components/DeadlineList'
import DashboardStats from './components/DashboardStats'

function App() {

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [showRegister, setShowRegister] = useState(false)

  // Show authentication screens
  if (!user) {

    if (showRegister) {
      return (
        <>
          <Register
            onRegister={() => setShowRegister(false)}
          />

          <button
            className="auth-switch"
            onClick={() => setShowRegister(false)}
          >
            Already have an account? Sign in
          </button>
        </>
      )
    }

    return (
      <>
        <Login
          onLogin={(loggedInUser) => {
            setUser(loggedInUser)
          }}
        />

        <button
          className="auth-switch"
          onClick={() => setShowRegister(true)}
        >
          Don't have an account? Create one
        </button>
      </>
    )
  }

  // Main dashboard
  return (
    <div className="app">
      <h1 style={{ color: 'red', position: 'relative', zIndex: 9999 }}>
      TEST
    </h1>
      <Sidebar />
      

      <main className="main">

        <Topbar />

        <section className="content">

          <div className="welcome">
            <h1>
              Good evening, {user.name} 👋
            </h1>

            <p>
              Here's what's happening today.
            </p>
          </div>

          <DashboardStats />

          <div className="section">

            <div className="section-header">
              <h2>Today's Tasks</h2>
            </div>

            <TaskList />

          </div>

          <Courses />

          <DeadlineList />

        </section>

      </main>

    </div>
  )
}

export default App