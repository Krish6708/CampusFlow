function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="logo">
        Campus<span>Flow</span>
      </div>

      <nav>
        <a className="active">🏠 Dashboard</a>
        <a>✅ Tasks</a>
        <a>📝 Assignments</a>
        <a>📚 Subjects</a>
        <a>📅 Calendar</a>
        <a>📂 Resources</a>
        <a>📢 Announcements</a>
      </nav>
      <button
  className="logout-button"
  onClick={() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.reload()
  }}
>
  Logout
</button>
    </aside>
  )
}

export default Sidebar