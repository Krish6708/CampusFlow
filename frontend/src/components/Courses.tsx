import { useEffect, useState } from 'react'
import CourseCard from './CourseCard'

type Course = {
  id: number
  name: string
  code: string
  instructor: string
  color: string
}

function Courses() {

  const [courses, setCourses] = useState<Course[]>([])

  useEffect(() => {
    fetch('http://localhost:3000/api/courses')
      .then((response) => response.json())
      .then((data) => setCourses(data))
  }, [])

  return (
    <section className="courses-section">

      <div className="section-header">
        <div>
          <h2>My Courses</h2>
          <p>Your current semester courses</p>
        </div>
      </div>

      <div className="courses-grid">

        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
          />
        ))}

      </div>

    </section>
  )
}

export default Courses