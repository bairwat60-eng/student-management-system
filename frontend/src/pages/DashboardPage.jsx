import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, GraduationCap, Plus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ErrorState from '../components/ErrorState.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { dashboardApi, getApiError } from '../services/api.js'
import { formatDate, fullName, initials } from '../utils/format.js'

const colors = ['lavender', 'mint', 'peach', 'blue', 'rose', 'gold']

function MetricCard({ label, value, note, icon: Icon, tone }) {
  return <article className="metric-card"><span className={`metric-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></span><div className="metric-copy"><span>{label}</span><strong>{value ?? '—'}</strong><small>{note}</small></div><span className="metric-indicator" /></article>
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setSummary(await dashboardApi.summary()) }
    catch (failure) { setError(typeof getApiError(failure) === 'string' ? getApiError(failure) : 'Dashboard data could not be loaded.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  return <>
    <PageHeader eyebrow="YOUR CAMPUS AT A GLANCE" title="Good morning, Admin" description="Here’s what’s happening across your campus." action={{ to: '/students/new', label: 'Add student' }} />
    {loading ? <LoadingState label="Loading your dashboard…" /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <section className="metrics-grid" aria-label="Student statistics">
        <MetricCard label="Total students" value={summary.totalStudents.toLocaleString()} note="Registered learners" icon={Users} tone="lavender" />
        <MetricCard label="Total courses" value={summary.totalCourses.toLocaleString()} note="Courses with enrollment" icon={BookOpen} tone="mint" />
        <MetricCard label="Recent records" value={summary.recentStudents.length.toLocaleString()} note="Latest five registrations" icon={GraduationCap} tone="peach" />
      </section>

      <section className="dashboard-grid">
        <article className="panel course-panel">
          <div className="panel-heading"><div><p className="panel-kicker">ENROLLMENT MIX</p><h2>Course statistics</h2><p>Current student count by course</p></div><span className="panel-badge"><BookOpen size={14} /> {summary.totalCourses} courses</span></div>
          {summary.courseStatistics.length ? <div className="course-stat-list">
            {summary.courseStatistics.map((course, index) => {
              const max = Math.max(...summary.courseStatistics.map((item) => item.studentCount), 1)
              const percent = Math.max(5, Math.round((course.studentCount / max) * 100))
              return <div className="course-stat" key={course.course}><div className="course-stat-top"><div className="course-name"><span className={`course-dot ${colors[index % colors.length]}`} />{course.course}</div><strong>{course.studentCount}<small> students</small></strong></div><div className="progress-track"><span className={`progress-fill ${colors[index % colors.length]}`} style={{ width: `${percent}%` }} /></div></div>
            })}
          </div> : <div className="empty-state compact"><span className="empty-illustration"><BookOpen size={23} /></span><strong>No course data yet</strong><p>Courses appear here after students are registered.</p></div>}
          <div className="panel-footnote"><span>Statistics are calculated from saved student records</span></div>
        </article>

        <article className="panel recent-panel">
          <div className="panel-heading"><div><p className="panel-kicker">LATEST ACTIVITY</p><h2>Recently added students</h2><p>Most recent registrations</p></div><Link className="text-link" to="/students">View all <ArrowRight size={14} /></Link></div>
          {summary.recentStudents.length ? <div className="recent-list">
            {summary.recentStudents.map((student, index) => <Link className="recent-row" to={`/students/${student.id}`} key={student.id}>
              <span className={`student-avatar avatar-${index % 5}`}>{initials(student)}</span><span className="recent-person"><strong>{fullName(student)}</strong><small>{student.registrationNumber}</small></span><span className="recent-course">{student.course}</span><span className="recent-date"><CalendarDays size={13} />{formatDate(student.enrollmentDate)}</span>
            </Link>)}
          </div> : <div className="empty-state"><span className="empty-illustration people-illustration"><Users size={24} /></span><strong>No student records yet</strong><p>Once students are registered, your latest records will show up here.</p><Link className="subtle-button" to="/students/new"><Plus size={15} /> Add your first student</Link></div>}
        </article>
      </section>
      <section className="quick-actions"><div><span className="quick-icon"><GraduationCap size={18} /></span><span><strong>Keep your records up to date</strong><small>Register a student to update your dashboard statistics.</small></span></div><Link className="quick-link" to="/students/new">Register student <ArrowRight size={15} /></Link></section>
    </>}
  </>
}
