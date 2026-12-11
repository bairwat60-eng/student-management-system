import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, GraduationCap, Mail, MapPin, Phone, Save, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ErrorState from '../components/ErrorState.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useToast } from '../components/ToastContext.jsx'
import { getApiError, studentApi } from '../services/api.js'

const fields = ['firstName', 'lastName', 'email', 'phoneNumber', 'dateOfBirth', 'gender', 'address', 'course', 'enrollmentDate']

function today() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function blankForm() {
  return { firstName: '', lastName: '', email: '', phoneNumber: '', dateOfBirth: '', gender: '', address: '', course: '', enrollmentDate: today() }
}

function studentToForm(student) {
  return Object.fromEntries(fields.map((field) => [field, student[field] ?? '']))
}

function toApiForm(form) {
  return { ...form, phoneNumber: form.phoneNumber.trim() || null, dateOfBirth: form.dateOfBirth || null,
    gender: form.gender || null, address: form.address.trim() || null }
}

function validate(form) {
  const errors = {}
  if (!form.firstName.trim()) errors.firstName = 'First name is required.'
  if (!form.lastName.trim()) errors.lastName = 'Last name is required.'
  if (!form.email.trim()) errors.email = 'Email address is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid email address.'
  if (form.phoneNumber && !/^[+()0-9 .-]{7,30}$/.test(form.phoneNumber.trim())) errors.phoneNumber = 'Enter a valid phone number.'
  if (!form.course.trim()) errors.course = 'Course is required.'
  if (!form.enrollmentDate) errors.enrollmentDate = 'Enrollment date is required.'
  return errors
}

function FormField({ label, name, value, onChange, error, required, icon: Icon, ...props }) {
  const id = `student-${name}`
  return <label className={`form-field${error ? ' has-error' : ''}`} htmlFor={id}>
    <span className="field-label">{Icon && <Icon size={14} />}{label}{required && <i>*</i>}</span>
    <input id={id} name={name} value={value} onChange={onChange} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} required={required} {...props} />
    {error && <small className="field-error" id={`${id}-error`}>{error}</small>}
  </label>
}

export default function StudentFormPage({ mode }) {
  const editing = mode === 'edit'
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [form, setForm] = useState(blankForm)
  const [initialForm, setInitialForm] = useState(null)
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(editing)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setSubmitError('')
    try {
      const student = await studentApi.get(id)
      const values = studentToForm(student)
      setForm(values); setInitialForm(values); setRegistrationNumber(student.registrationNumber)
    } catch (failure) {
      const message = getApiError(failure)
      setSubmitError(typeof message === 'string' ? message : 'The student record could not be loaded.')
    } finally { setLoading(false) }
  }, [id])

  useEffect(() => { if (editing) load() }, [editing, load])

  const changeField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
    setSubmitError('')
  }

  const submit = async (event, strategy = 'PUT') => {
    event.preventDefault()
    const errors = validate(form)
    setFieldErrors(errors); setSubmitError('')
    if (Object.keys(errors).length) {
      setSubmitError('Review the highlighted fields to continue.')
      return
    }

    const payload = toApiForm(form)
    let changes = payload
    if (editing && strategy === 'PATCH') {
      changes = Object.fromEntries(fields.filter((field) => form[field] !== initialForm[field]).map((field) => [field, payload[field]]))
      if (!Object.keys(changes).length) {
        setSubmitError('There are no changes to save yet.')
        return
      }
    }

    setBusy(true)
    try {
      const saved = editing
        ? strategy === 'PATCH' ? await studentApi.patch(id, changes) : await studentApi.update(id, payload)
        : await studentApi.create(payload)
      notify(editing ? 'Student record updated successfully.' : 'Student registered successfully.')
      navigate(`/students/${saved.id}`, { replace: true })
    } catch (failure) {
      const message = getApiError(failure)
      if (typeof message === 'object') {
        setFieldErrors(message)
        setSubmitError('Please review the field errors below.')
      } else {
        setSubmitError(message)
      }
    } finally { setBusy(false) }
  }

  if (loading) return <><PageHeader title="Edit student" backTo="/students" /><LoadingState label="Loading student record…" /></>
  if (editing && submitError && !initialForm) return <><PageHeader title="Edit student" backTo="/students" /><ErrorState message={submitError} onRetry={load} /></>

  return <>
    <PageHeader eyebrow={editing ? 'UPDATE RECORD' : 'NEW REGISTRATION'} title={editing ? 'Edit student' : 'Add a student'} description={editing ? 'Update the student’s information below.' : 'Enter the student details to add them to your records.'} backTo={editing ? `/students/${id}` : '/students'} />
    <form className="student-form" onSubmit={(event) => submit(event)} noValidate>
      <div className="panel form-panel">
        <div className="form-section-heading"><span className="form-section-icon"><UserRound size={17} /></span><div><h2>Personal information</h2><p>Basic identity and contact details for this student.</p></div></div>
        <div className="form-grid">
          <FormField label="First name" name="firstName" value={form.firstName} onChange={changeField} error={fieldErrors.firstName} required autoComplete="given-name" placeholder="e.g. Asha" />
          <FormField label="Last name" name="lastName" value={form.lastName} onChange={changeField} error={fieldErrors.lastName} required autoComplete="family-name" placeholder="e.g. Patel" />
          <FormField label="Email address" name="email" type="email" value={form.email} onChange={changeField} error={fieldErrors.email} required autoComplete="email" icon={Mail} placeholder="student@example.com" />
          <FormField label="Phone number" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={changeField} error={fieldErrors.phoneNumber} autoComplete="tel" icon={Phone} placeholder="+91 98765 43210" />
          <FormField label="Date of birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={changeField} error={fieldErrors.dateOfBirth} icon={CalendarDays} />
          <label className="form-field" htmlFor="student-gender"><span className="field-label"><UserRound size={14} />Gender</span><select id="student-gender" name="gender" value={form.gender} onChange={changeField}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></select></label>
          <FormField label="Address" name="address" value={form.address} onChange={changeField} error={fieldErrors.address} icon={MapPin} placeholder="City, state or full address" />
        </div>
      </div>

      <div className="panel form-panel">
        <div className="form-section-heading"><span className="form-section-icon mint"><GraduationCap size={18} /></span><div><h2>Academic information</h2><p>Choose the course and enrollment date for this student.</p></div></div>
        <div className="form-grid form-grid-academic">
          <FormField label="Course" name="course" value={form.course} onChange={changeField} error={fieldErrors.course} required icon={GraduationCap} placeholder="e.g. Computer Science" />
          <FormField label="Enrollment date" name="enrollmentDate" type="date" value={form.enrollmentDate} onChange={changeField} error={fieldErrors.enrollmentDate} required icon={CalendarDays} />
        </div>
        {editing && <div className="registration-note"><span className="registration-note-mark">#</span><span><strong>Registration number</strong><small>This unique number is assigned by Campusly and cannot be changed.</small></span><b>{registrationNumber}</b></div>}
      </div>

      {submitError && <div className="form-submit-error" role="alert">{submitError}</div>}
      <div className="form-actions"><Link className="secondary-button" to={editing ? `/students/${id}` : '/students'}>Cancel</Link>
        {editing && <button className="secondary-button patch-button" type="button" disabled={busy} onClick={(event) => submit(event, 'PATCH')}>Save changed fields <ArrowRight size={15} /></button>}
        <button className="primary-button" type="submit" disabled={busy}><Save size={16} />{busy ? 'Saving…' : editing ? 'Save all fields' : 'Register student'}</button>
      </div>
    </form>
  </>
}
