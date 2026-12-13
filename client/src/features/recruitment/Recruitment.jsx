import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Users,
  Search,
  Plus,
  CalendarDays,
  MapPin,
  X,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import {
  getJobs,
  createJob,
  getApplications,
  createApplication,
  updateApplication,
  getRecruitmentDepartments,
  downloadCandidateResume,
} from './recruitmentService'

const stages = [
  'Applied',
  'Screening',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
  'On Hold',
]

const initialJob = {
  title: '',
  department: '',
  location: '',
  employmentType: 'Full-Time',
  experience: '',
  salaryRange: '',
  vacancies: 1,
  description: '',
  requirements: '',
  skills: '',
  applicationDeadline: '',
  status: 'Open',
}

const initialCandidate = {
  job: '',
  candidateName: '',
  email: '',
  phone: '',
  experience: 'Fresher',
  currentCompany: '',
  skills: '',
  resume: null,
}

const toList = (value) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

export default function Recruitment() {
  const { user } = useAuth()
  const canCreate = ['SUPER_ADMIN', 'HR_ADMIN'].includes(user?.role)
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [departments, setDepartments] = useState([])
  const [activeTab, setActiveTab] = useState('jobs')
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [showJobForm, setShowJobForm] = useState(false)
  const [showCandidateForm, setShowCandidateForm] = useState(false)
  const [jobForm, setJobForm] = useState(initialJob)
  const [candidateForm, setCandidateForm] = useState(initialCandidate)
  const [feedbackApplication, setFeedbackApplication] = useState(null)
  const [feedbackForm, setFeedbackForm] = useState({
    interviewDate: '',
    interviewFeedback: '',
    notes: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [updatingApplicationId, setUpdatingApplicationId] = useState('')
  const [downloadingApplicationId, setDownloadingApplicationId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrentRequest = true

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const [jobResult, applicationResult, departmentResult] =
          await Promise.all([
            getJobs(),
            getApplications(),
            getRecruitmentDepartments(),
          ])

        if (!isCurrentRequest) return

        setJobs(jobResult.data.jobs || [])
        setApplications(applicationResult.data.applications || [])
        setDepartments(
          departmentResult.data.departments || departmentResult.data || [],
        )
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load recruitment data',
          )
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      isCurrentRequest = false
    }
  }, [refreshKey])

  function showSuccess(text) {
    setMessage(text)
    setError('')
  }

  async function handleCreateJob(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      await createJob({
        ...jobForm,
        vacancies: Number(jobForm.vacancies),
        requirements: toList(jobForm.requirements),
        skills: toList(jobForm.skills),
        applicationDeadline: jobForm.applicationDeadline || null,
      })

      setJobForm(initialJob)
      setShowJobForm(false)
      showSuccess('Job opening created successfully.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to create job opening',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleCreateCandidate(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const formData = new FormData()
      formData.append('job', candidateForm.job)
      formData.append('candidateName', candidateForm.candidateName)
      formData.append('email', candidateForm.email)
      formData.append('phone', candidateForm.phone)
      formData.append('experience', candidateForm.experience)
      formData.append('currentCompany', candidateForm.currentCompany)
      formData.append('skills', JSON.stringify(toList(candidateForm.skills)))

      if (candidateForm.resume) {
        formData.append('resume', candidateForm.resume)
      }

      await createApplication(formData)

      setCandidateForm(initialCandidate)
      setShowCandidateForm(false)
      showSuccess('Candidate application added successfully.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to add candidate',
      )
    } finally {
      setSaving(false)
    }
  }

  function handleResumeChange(event) {
    const file = event.target.files?.[0] || null
    const allowedExtensions = /\.(pdf|doc|docx)$/i

    if (file && file.size > 5 * 1024 * 1024) {
      setError('Resume must be 5 MB or smaller.')
      event.target.value = ''
      return
    }

    if (file && !allowedExtensions.test(file.name)) {
      setError('Only PDF, DOC and DOCX resumes are allowed.')
      event.target.value = ''
      return
    }

    setError('')
    setCandidateForm((current) => ({ ...current, resume: file }))
  }

  async function handleDownloadResume(application) {
    setError('')
    setDownloadingApplicationId(application._id)

    try {
      const response = await downloadCandidateResume(application._id)
      const blob = new Blob([response.data], {
        type: response.data.type || 'application/octet-stream',
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      const originalName = application.resumeOriginalName
        ?.split(/[\\/]/)
        .pop()

      link.href = url
      link.download = originalName || `candidate-resume-${application._id}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to download resume',
      )
    } finally {
      setDownloadingApplicationId('')
    }
  }

  async function handleStageChange(applicationId, stage) {
    setMessage('')
    setError('')
    setUpdatingApplicationId(applicationId)

    try {
      await updateApplication(applicationId, { stage })
      showSuccess('Candidate stage updated.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to update candidate stage',
      )
    } finally {
      setUpdatingApplicationId('')
    }
  }

  function openFeedback(application) {
    setFeedbackApplication(application)
    setFeedbackForm({
      interviewDate: application.interviewDate
        ? new Date(application.interviewDate).toISOString().slice(0, 16)
        : '',
      interviewFeedback: application.interviewFeedback || '',
      notes: application.notes || '',
    })
  }

  async function handleSaveFeedback(event) {
    event.preventDefault()
    if (!feedbackApplication) return

    setSaving(true)
    setMessage('')
    setError('')

    try {
      await updateApplication(feedbackApplication._id, {
        interviewDate: feedbackForm.interviewDate
          ? new Date(feedbackForm.interviewDate).toISOString()
          : null,
        interviewFeedback: feedbackForm.interviewFeedback,
        notes: feedbackForm.notes,
        stage: 'Interview',
      })

      setFeedbackApplication(null)
      showSuccess('Interview details saved.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to save interview details',
      )
    } finally {
      setSaving(false)
    }
  }

  const query = search.trim().toLowerCase()
  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.candidateName?.toLowerCase().includes(query) ||
      application.email?.toLowerCase().includes(query) ||
      application.job?.title?.toLowerCase().includes(query)
    const matchesStage = !stageFilter || application.stage === stageFilter
    return matchesSearch && matchesStage
  })

  const openJobs = jobs.filter((job) => job.status === 'Open').length
  const shortlisted = applications.filter(
    (application) => application.stage === 'Shortlisted',
  ).length
  const interviews = applications.filter(
    (application) => application.stage === 'Interview',
  ).length
  const selected = applications.filter(
    (application) => application.stage === 'Selected',
  ).length

  function stageClass(stage) {
    const styles = {
      Applied: 'bg-blue-100 text-blue-700',
      Screening: 'bg-purple-100 text-purple-700',
      Shortlisted: 'bg-indigo-100 text-indigo-700',
      Interview: 'bg-amber-100 text-amber-700',
      Selected: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
      'On Hold': 'bg-gray-100 text-gray-700',
    }

    return styles[stage] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Recruitment</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage job openings and candidate applications.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : undefined} />
            Refresh
          </button>
          {canCreate && (
            <>
              <button
                type="button"
                onClick={() => {
                  setShowJobForm(true)
                  setShowCandidateForm(false)
                }}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                <Plus size={18} />
                Create Job
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCandidateForm(true)
                  setShowJobForm(false)
                }}
                className="flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-white"
              >
                <Plus size={18} />
                Add Candidate
              </button>
            </>
          )}
        </div>
      </div>

      {message && (
        <div role="status" className="rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: 'Open Jobs',
            value: openJobs,
            icon: BriefcaseBusiness,
            color: 'bg-blue-100 text-blue-600',
          },
          {
            title: 'Total Candidates',
            value: applications.length,
            icon: Users,
            color: 'bg-purple-100 text-purple-600',
          },
          {
            title: 'Shortlisted',
            value: shortlisted,
            icon: Users,
            color: 'bg-indigo-100 text-indigo-600',
          },
          {
            title: 'Interviews',
            value: interviews,
            icon: CalendarDays,
            color: 'bg-amber-100 text-amber-600',
          },
          {
            title: 'Selected',
            value: selected,
            icon: Users,
            color: 'bg-green-100 text-green-600',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="rounded-lg border bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className="mt-2 text-2xl font-bold">{item.value}</h2>
                </div>
                <div className={`rounded-lg p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {canCreate && showJobForm && (
        <form
          onSubmit={handleCreateJob}
          className="space-y-4 rounded-lg border bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Create Job Opening</h2>
            <button
              type="button"
              aria-label="Close job form"
              onClick={() => setShowJobForm(false)}
              className="text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              className="rounded-lg border p-3"
              placeholder="Job Title"
              required
              value={jobForm.title}
              onChange={(event) =>
                setJobForm({ ...jobForm, title: event.target.value })
              }
            />
            <select
              className="rounded-lg border p-3"
              required
              value={jobForm.department}
              onChange={(event) =>
                setJobForm({ ...jobForm, department: event.target.value })
              }
            >
              <option value="">Select Department</option>
              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.name}
                </option>
              ))}
            </select>
            <input
              className="rounded-lg border p-3"
              placeholder="Location"
              required
              value={jobForm.location}
              onChange={(event) =>
                setJobForm({ ...jobForm, location: event.target.value })
              }
            />
            <select
              className="rounded-lg border p-3"
              value={jobForm.employmentType}
              onChange={(event) =>
                setJobForm({ ...jobForm, employmentType: event.target.value })
              }
            >
              <option>Full-Time</option>
              <option>Part-Time</option>
              <option>Contract</option>
              <option>Intern</option>
            </select>
            <input
              className="rounded-lg border p-3"
              placeholder="Experience (e.g. 0-2 Years)"
              value={jobForm.experience}
              onChange={(event) =>
                setJobForm({ ...jobForm, experience: event.target.value })
              }
            />
            <input
              className="rounded-lg border p-3"
              placeholder="Salary Range (e.g. 3-5 LPA)"
              value={jobForm.salaryRange}
              onChange={(event) =>
                setJobForm({ ...jobForm, salaryRange: event.target.value })
              }
            />
            <input
              type="number"
              min="1"
              className="rounded-lg border p-3"
              placeholder="Number of Vacancies"
              required
              value={jobForm.vacancies}
              onChange={(event) =>
                setJobForm({ ...jobForm, vacancies: event.target.value })
              }
            />
            <input
              type="date"
              className="rounded-lg border p-3"
              value={jobForm.applicationDeadline}
              onChange={(event) =>
                setJobForm({ ...jobForm, applicationDeadline: event.target.value })
              }
            />
            <textarea
              className="rounded-lg border p-3 md:col-span-2"
              placeholder="Job Description"
              rows={3}
              required
              value={jobForm.description}
              onChange={(event) =>
                setJobForm({ ...jobForm, description: event.target.value })
              }
            />
            <input
              className="rounded-lg border p-3"
              placeholder="Requirements (comma separated)"
              value={jobForm.requirements}
              onChange={(event) =>
                setJobForm({ ...jobForm, requirements: event.target.value })
              }
            />
            <input
              className="rounded-lg border p-3"
              placeholder="Skills (comma separated)"
              value={jobForm.skills}
              onChange={(event) =>
                setJobForm({ ...jobForm, skills: event.target.value })
              }
            />
          </div>

          <button
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Job'}
          </button>
        </form>
      )}

      {canCreate && showCandidateForm && (
        <form
          onSubmit={handleCreateCandidate}
          className="space-y-4 rounded-lg border bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Add Candidate</h2>
            <button
              type="button"
              aria-label="Close candidate form"
              onClick={() => setShowCandidateForm(false)}
              className="text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <select
              required
              className="rounded-lg border p-3"
              value={candidateForm.job}
              onChange={(event) =>
                setCandidateForm({ ...candidateForm, job: event.target.value })
              }
            >
              <option value="">Select Job</option>
              {jobs
                .filter((job) => job.status === 'Open')
                .map((job) => (
                  <option key={job._id} value={job._id}>
                    {job.title}
                  </option>
                ))}
            </select>
            <input
              required
              className="rounded-lg border p-3"
              placeholder="Candidate Name"
              value={candidateForm.candidateName}
              onChange={(event) =>
                setCandidateForm({
                  ...candidateForm,
                  candidateName: event.target.value,
                })
              }
            />
            <input
              type="email"
              required
              className="rounded-lg border p-3"
              placeholder="Email"
              value={candidateForm.email}
              onChange={(event) =>
                setCandidateForm({ ...candidateForm, email: event.target.value })
              }
            />
            <input
              required
              maxLength={10}
              inputMode="numeric"
              pattern="[0-9]{10}"
              className="rounded-lg border p-3"
              placeholder="10-digit Mobile Number"
              value={candidateForm.phone}
              onChange={(event) =>
                setCandidateForm({
                  ...candidateForm,
                  phone: event.target.value.replace(/\D/g, ''),
                })
              }
            />
            <input
              className="rounded-lg border p-3"
              placeholder="Experience"
              value={candidateForm.experience}
              onChange={(event) =>
                setCandidateForm({
                  ...candidateForm,
                  experience: event.target.value,
                })
              }
            />
            <input
              className="rounded-lg border p-3"
              placeholder="Current Company"
              value={candidateForm.currentCompany}
              onChange={(event) =>
                setCandidateForm({
                  ...candidateForm,
                  currentCompany: event.target.value,
                })
              }
            />
            <input
              className="rounded-lg border p-3 md:col-span-2"
              placeholder="Skills (comma separated)"
              value={candidateForm.skills}
              onChange={(event) =>
                setCandidateForm({ ...candidateForm, skills: event.target.value })
              }
            />
            <label
              htmlFor="candidateResume"
              className="text-sm font-medium md:col-span-2"
            >
              Resume (PDF, DOC or DOCX; max 5 MB)
              <input
                id="candidateResume"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleResumeChange}
                className="mt-1 w-full rounded-lg border p-3"
              />
              {candidateForm.resume && (
                <span className="mt-1 block text-xs text-slate-500">
                  Selected: {candidateForm.resume.name}
                </span>
              )}
            </label>
          </div>

          <button
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Candidate'}
          </button>
        </form>
      )}

      <div className="flex gap-3 border-b">
        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          className={`px-4 py-3 ${
            activeTab === 'jobs'
              ? 'border-b-2 border-blue-600 font-semibold text-blue-600'
              : 'text-gray-500'
          }`}
        >
          Job Openings ({jobs.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('candidates')}
          className={`px-4 py-3 ${
            activeTab === 'candidates'
              ? 'border-b-2 border-blue-600 font-semibold text-blue-600'
              : 'text-gray-500'
          }`}
        >
          Candidates ({applications.length})
        </button>
      </div>

      {activeTab === 'jobs' && (
        <section className="overflow-hidden rounded-lg border bg-white">
          <div className="flex items-center gap-2 border-b p-4">
            <BriefcaseBusiness size={18} />
            <h2 className="font-semibold">Job Openings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th scope="col" className="p-4">Job Title</th>
                  <th scope="col" className="p-4">Department</th>
                  <th scope="col" className="p-4">Location</th>
                  <th scope="col" className="p-4">Vacancies</th>
                  <th scope="col" className="p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="p-8 text-center">Loading jobs...</td></tr>
                ) : jobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500">
                      No jobs found. Create your first job opening.
                    </td>
                  </tr>
                ) : (
                  jobs.map((job) => (
                    <tr key={job._id} className="border-t">
                      <td className="p-4 font-medium">{job.title}</td>
                      <td className="p-4">{job.department?.name || '—'}</td>
                      <td className="p-4">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {job.location}
                        </span>
                      </td>
                      <td className="p-4">{job.vacancies}</td>
                      <td className="p-4">{job.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'candidates' && (
        <section className="overflow-hidden rounded-lg border bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
            <h2 className="font-semibold">Candidate Applications</h2>
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center gap-2 rounded-lg border px-3">
                <Search size={16} className="text-gray-400" />
                <input
                  aria-label="Search candidates"
                  className="min-w-0 p-2 outline-none"
                  placeholder="Search candidate..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <select
                aria-label="Filter by recruitment stage"
                className="rounded-lg border p-2"
                value={stageFilter}
                onChange={(event) => setStageFilter(event.target.value)}
              >
                <option value="">All Stages</option>
                {stages.map((stage) => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th scope="col" className="p-4">Candidate</th>
                  <th scope="col" className="p-4">Job</th>
                  <th scope="col" className="p-4">Experience</th>
                  <th scope="col" className="p-4">Applied On</th>
                  <th scope="col" className="p-4">Stage</th>
                  <th scope="col" className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-8 text-center">Loading candidates...</td></tr>
                ) : filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No candidate applications found.
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((application) => (
                    <tr key={application._id} className="border-t">
                      <td className="p-4">
                        <p className="font-medium">{application.candidateName}</p>
                        <p className="text-gray-500">{application.email}</p>
                      </td>
                      <td className="p-4">{application.job?.title || '—'}</td>
                      <td className="p-4">{application.experience || 'Fresher'}</td>
                      <td className="p-4">
                        {application.appliedAt
                          ? new Date(application.appliedAt).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="p-4">
                        <select
                          aria-label={`Stage for ${application.candidateName}`}
                          value={application.stage}
                          disabled={updatingApplicationId === application._id}
                          onChange={(event) =>
                            handleStageChange(application._id, event.target.value)
                          }
                          className={`rounded-lg border-0 px-2 py-1 text-xs ${stageClass(application.stage)}`}
                        >
                          {stages.map((stage) => (
                            <option key={stage} value={stage}>{stage}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-2">
                          {application.resumeFileName && (
                            <button
                              type="button"
                              disabled={downloadingApplicationId === application._id}
                              onClick={() => handleDownloadResume(application)}
                              className="text-left text-blue-600 hover:underline disabled:opacity-50"
                            >
                              {downloadingApplicationId === application._id
                                ? 'Downloading...'
                                : 'Download Resume'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openFeedback(application)}
                            className="text-left text-indigo-600 hover:underline"
                          >
                            Interview Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {feedbackApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveFeedback}
            className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Interview Details</h2>
              <button
                type="button"
                aria-label="Close interview details"
                onClick={() => setFeedbackApplication(null)}
              >
                <X />
              </button>
            </div>
            <p className="text-sm text-gray-500">
              Candidate: {feedbackApplication.candidateName}
            </p>
            <label className="block text-sm font-medium" htmlFor="interviewDate">
              Interview Date &amp; Time
              <input
                id="interviewDate"
                type="datetime-local"
                className="mt-1 w-full rounded-lg border p-3"
                value={feedbackForm.interviewDate}
                onChange={(event) =>
                  setFeedbackForm({
                    ...feedbackForm,
                    interviewDate: event.target.value,
                  })
                }
              />
            </label>
            <label className="block text-sm font-medium" htmlFor="interviewFeedback">
              Interview Feedback
              <textarea
                id="interviewFeedback"
                rows={3}
                className="mt-1 w-full rounded-lg border p-3"
                value={feedbackForm.interviewFeedback}
                onChange={(event) =>
                  setFeedbackForm({
                    ...feedbackForm,
                    interviewFeedback: event.target.value,
                  })
                }
              />
            </label>
            <label className="block text-sm font-medium" htmlFor="interviewNotes">
              HR Notes
              <textarea
                id="interviewNotes"
                rows={2}
                className="mt-1 w-full rounded-lg border p-3"
                value={feedbackForm.notes}
                onChange={(event) =>
                  setFeedbackForm({ ...feedbackForm, notes: event.target.value })
                }
              />
            </label>
            <button
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Interview Details'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
