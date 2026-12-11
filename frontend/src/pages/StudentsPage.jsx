import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ErrorState from '../components/ErrorState.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useToast } from '../components/ToastContext.jsx'
import { getApiError, studentApi } from '../services/api.js'
import { formatDate, fullName, initials } from '../utils/format.js'

export default function StudentsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const { notify } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setData(await studentApi.list({ page, size: 10, search: search.trim() || undefined, sortBy: 'enrollmentDate', direction: 'desc' })) }
    catch (failure) { const message = getApiError(failure); setError(typeof message === 'string' ? message : 'Student records could not be loaded.') }
    finally { setLoading(false) }
  }, [page, search, refreshKey])

  useEffect(() => {
    const timer = window.setTimeout(load, search ? 280 : 0)
    return () => window.clearTimeout(timer)
  }, [load, search])

  const removeStudent = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await studentApi.remove(deleting.id)
      notify(`${fullName(deleting)} was removed.`)
      setDeleting(null)
      setRefreshKey((key) => key + 1)
    } catch (failure) {
      const message = getApiError(failure)
      notify(typeof message === 'string' ? message : 'The student could not be deleted.', 'error')
    } finally { setDeleteBusy(false) }
  }

  return <>
    <PageHeader eyebrow="STUDENT DIRECTORY" title="All students" description="Search, review, and manage student records." action={{ to: '/students/new', label: 'Add student' }} />
    <section className="panel directory-panel">
      <div className="directory-toolbar"><div><h2>Student directory</h2><p>{data ? `${data.totalElements.toLocaleString()} student${data.totalElements === 1 ? '' : 's'} in your records` : 'Browse all registered students'}</p></div>
        <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} placeholder="Search name, email or registration no." aria-label="Search students" />{search && <button type="button" className="clear-search" onClick={() => setSearch('')} aria-label="Clear search">×</button>}</label>
      </div>
      {loading ? <LoadingState label="Loading student records…" /> : error ? <ErrorState message={error} onRetry={load} /> : data.content.length ? <>
        <div className="table-scroll"><table className="student-table"><thead><tr><th>STUDENT</th><th>REGISTRATION NO.</th><th>EMAIL</th><th>PHONE</th><th>COURSE</th><th>ENROLLED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
          {data.content.map((student, index) => <tr key={student.id}>
            <td><Link className="table-person" to={`/students/${student.id}`}><span className={`student-avatar avatar-${index % 5}`}>{initials(student)}</span><span><strong>{fullName(student)}</strong><small>Student</small></span></Link></td>
            <td><span className="registration-pill">{student.registrationNumber}</span></td><td><span className="table-secondary">{student.email}</span></td><td><span className="table-secondary">{student.phoneNumber || '—'}</span></td><td><span className="course-pill">{student.course}</span></td><td><span className="table-secondary">{formatDate(student.enrollmentDate)}</span></td>
            <td><div className="row-actions"><Link to={`/students/${student.id}`} title="View student" aria-label={`View ${fullName(student)}`}><Eye size={16} /></Link><Link to={`/students/${student.id}/edit`} title="Edit student" aria-label={`Edit ${fullName(student)}`}><Pencil size={16} /></Link><button title="Delete student" aria-label={`Delete ${fullName(student)}`} onClick={() => setDeleting(student)}><Trash2 size={16} /></button></div></td>
          </tr>)}
        </tbody></table></div>
        <div className="table-footer"><span>Showing <strong>{data.totalElements ? page * data.size + 1 : 0}–{Math.min((page + 1) * data.size, data.totalElements)}</strong> of <strong>{data.totalElements}</strong> students</span><div className="pagination"><button aria-label="Previous page" disabled={page <= 0} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /></button><span>Page <strong>{page + 1}</strong> of <strong>{Math.max(1, data.totalPages)}</strong></span><button aria-label="Next page" disabled={page + 1 >= data.totalPages} onClick={() => setPage((current) => current + 1)}><ChevronRight size={16} /></button></div></div>
      </> : <div className="empty-state directory-empty"><span className="empty-illustration"><Users size={24} /></span><strong>{search ? 'No matching students' : 'No students registered yet'}</strong><p>{search ? 'Try a different name, email, or registration number.' : 'Start by adding your first student record.'}</p>{!search && <Link className="subtle-button" to="/students/new"><Plus size={15} /> Add first student</Link>}</div>}
    </section>
    {deleting && <ConfirmDialog title="Delete this student?" description={`This will permanently remove ${fullName(deleting)} (${deleting.registrationNumber}) from your records.`} busy={deleteBusy} onCancel={() => setDeleting(null)} onConfirm={removeStudent} />}
  </>
}
