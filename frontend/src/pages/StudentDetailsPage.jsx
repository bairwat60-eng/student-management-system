import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Edit3, GraduationCap, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import ErrorState from '../components/ErrorState.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { getApiError, studentApi } from '../services/api.js'
import { formatDate, fullName, initials } from '../utils/format.js'

function InfoItem({ icon: Icon, label, value }) {
  return <div className="info-item"><span className="info-icon"><Icon size={16} /></span><div><small>{label}</small><strong>{value || 'Not provided'}</strong></div></div>
}

export default function StudentDetailsPage() {
  const { id } = useParams()
  const [student, setStudent] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setStudent(await studentApi.get(id)) }
    catch (failure) { const message = getApiError(failure); setError(typeof message === 'string' ? message : 'Student details could not be loaded.') }
    finally { setLoading(false) }
  }, [id])
  useEffect(() => { load() }, [load])

  if (loading) return <><PageHeader title="Student profile" backTo="/students" /><LoadingState label="Loading student profile…" /></>
  if (error) return <><PageHeader title="Student profile" backTo="/students" /><ErrorState message={error} onRetry={load} /></>

  return <>
    <PageHeader eyebrow="STUDENT PROFILE" title="Student details" description="Review this student’s registration and contact information." backTo="/students" />
    <section className="profile-hero panel"><div className="profile-identity"><span className="profile-avatar">{initials(student)}</span><div><span className="profile-label">STUDENT RECORD</span><h2>{fullName(student)}</h2><p>{student.registrationNumber}</p></div></div><Link className="secondary-button edit-profile" to={`/students/${student.id}/edit`}><Edit3 size={15} /> Edit profile</Link></section>
    <section className="details-grid">
      <article className="panel details-panel"><div className="panel-heading"><div><p className="panel-kicker">PERSONAL INFORMATION</p><h2>About the student</h2></div><UserRound size={18} className="panel-heading-icon" /></div><div className="info-grid">
        <InfoItem icon={UserRound} label="Full name" value={fullName(student)} /><InfoItem icon={CalendarDays} label="Date of birth" value={formatDate(student.dateOfBirth)} /><InfoItem icon={UserRound} label="Gender" value={student.gender} /><InfoItem icon={MapPin} label="Address" value={student.address} />
      </div></article>
      <article className="panel details-panel"><div className="panel-heading"><div><p className="panel-kicker">REGISTRATION</p><h2>Academic information</h2></div><GraduationCap size={19} className="panel-heading-icon" /></div><div className="info-grid">
        <InfoItem icon={Mail} label="Email address" value={student.email} /><InfoItem icon={Phone} label="Phone number" value={student.phoneNumber} /><InfoItem icon={GraduationCap} label="Course" value={student.course} /><InfoItem icon={CalendarDays} label="Enrollment date" value={formatDate(student.enrollmentDate)} />
      </div><div className="record-meta"><span>Record added</span><strong>{formatDate(student.createdAt)}</strong></div></article>
    </section>
    <Link className="back-link details-back" to="/students"><ArrowLeft size={15} /> Return to all students</Link>
  </>
}
