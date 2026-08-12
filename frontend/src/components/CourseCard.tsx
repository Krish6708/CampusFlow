type Course = {
  id: number
  name: string
  code: string
  instructor: string
  color: string
}

type CourseCardProps = {
  course: Course
}

function CourseCard({ course }: CourseCardProps) {
  return (
    <div className={`course-card ${course.color}`}>
      <div className="course-code">
        {course.code}
      </div>

      <h3>{course.name}</h3>

      <p>{course.instructor}</p>
    </div>
  )
}

export default CourseCard