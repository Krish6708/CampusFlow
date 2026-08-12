require('dotenv').config()
const express = require('express')
const jwt = require('jsonwebtoken')
const cors = require('cors')
const { Pool } = require('pg')
const bcrypt = require('bcrypt')

const app = express()

app.use(cors({
  origin: 'http://localhost:5173'
}))
app.use(express.json())

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME ,
  password: process.env.DB_PASSWORD,
})
pool.query('SELECT NOW()', (err, result) => {
  if (err) {
    console.error('DATABASE CONNECTION ERROR:', err)
  } else {
    console.log('DATABASE CONNECTED:', result.rows[0])
  }
})
const JWT_SECRET = process.env.JWT_SECRET

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required'
    })
  }

  const token = authHeader.split(' ')[1]

  try {
    const user = jwt.verify(token, JWT_SECRET)

    req.user = user

    next()
  } catch (error) {
    return res.status(403).json({
      error: 'Invalid or expired token'
    })
  }
}

app.get('/', (req, res) => {
  res.json({
    message: 'CampusFlow backend is running!'
  })
})


app.get('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM tasks
       WHERE user_id = $1
       ORDER BY
         CASE priority
           WHEN 'High' THEN 1
           WHEN 'Medium' THEN 2
           WHEN 'Low' THEN 3
         END,
         due_date NULLS LAST,
         id`,
      [req.user.id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database error' })
  }
})

app.post('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const { title, priority, due_date } = req.body
    const allowedPriorities = ['High', 'Medium', 'Low']

if (priority && !allowedPriorities.includes(priority)) {
  return res.status(400).json({
    error: 'Invalid priority'
  })
}
    console.log('NEW TASK:', {
      title,
      priority,
      due_date
    })

    if (!title || title.trim() === '') {
      return res.status(400).json({
        error: 'Task title is required'
      })
    }

    const result = await pool.query(
      `INSERT INTO tasks
       (title, completed, user_id, priority, due_date)
       VALUES ($1, false, $2, $3, $4)
       RETURNING *`,
      [
        title.trim(),
        req.user.id,
        priority || 'Medium',
        due_date || null
      ]
    )

    res.status(201).json(result.rows[0])

  } catch (error) {
    console.error('ADD TASK ERROR:', error)

    res.status(500).json({
      error: 'Database error'
    })
  }
})

app.patch('/api/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const { completed } = req.body
if (typeof completed !== 'boolean') {
  return res.status(400).json({
    error: 'completed must be a boolean'
  })
}
    const result = await pool.query(
      `UPDATE tasks
       SET completed = $1
       WHERE id = $2
       AND user_id = $3
       RETURNING *`,
      [
        completed,
        req.params.id,
        req.user.id
      ]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Task not found'
      })
    }

    res.json(result.rows[0])

  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Database error'
    })
  }
})

app.delete('/api/tasks/:id', authenticateToken, async (req, res) => {
  try {

    const result = await pool.query(
      `DELETE FROM tasks
       WHERE id = $1
       AND user_id = $2
       RETURNING *`,
      [
        req.params.id,
        req.user.id
      ]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Task not found'
      })
    }

    res.json({
      message: 'Task deleted'
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      error: 'Database error'
    })
  }
})

app.get('/api/courses', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM courses ORDER BY id'
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database error' })
  }
})
app.get('/api/deadlines', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM deadlines
       WHERE user_id = $1
       ORDER BY due_date`,
      [req.user.id]
    )

    res.json(result.rows)

  } catch (error) {
    console.error(error)

    res.status(500).json({
      error: 'Database error'
    })
  }
})

app.get('/api/stats', authenticateToken, async (req, res) => {
  try {

    const tasksResult = await pool.query(
      `SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (
          WHERE completed = true
        ) AS completed
       FROM tasks
       WHERE user_id = $1`,
      [req.user.id]
    )

    const deadlinesResult = await pool.query(
      `SELECT COUNT(*) AS upcoming
       FROM deadlines
       WHERE user_id = $1
       AND due_date >= CURRENT_DATE`,
      [req.user.id]
    )

    res.json({
      totalTasks: Number(tasksResult.rows[0].total),
      completedTasks: Number(tasksResult.rows[0].completed),
      upcomingDeadlines: Number(
        deadlinesResult.rows[0].upcoming
      )
    })

  } catch (error) {

    console.error(error)

    res.status(500).json({
      error: 'Database error'
    })
  }
})

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'All fields are required'
      })
    }

    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'Email already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email, hashedPassword]
    )

    res.status(201).json(result.rows[0])

  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Registration failed'
    })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid email or password'
      })
    }

    const user = result.rows[0]

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email
      },
      JWT_SECRET,
      {
        expiresIn: '7d'
      }
    )

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Login failed'
    })
  }
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})