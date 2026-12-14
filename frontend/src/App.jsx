
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'https://appoint-ease-api-9k2b.onrender.com/api/appointments'
function App() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')

  const emptyForm = {
    patientName: '',
    doctorName: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    status: 'Pending'
  }

  const [form, setForm] = useState(emptyForm)

  const fetchAppointments = async () => {
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Could not load appointments')
      const data = await response.json()
      setAppointments(data)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL
      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Something went wrong')

      setMessage(editingId ? 'Appointment updated successfully!' : 'Appointment added successfully!')
      setForm(emptyForm)
      setEditingId(null)
      fetchAppointments()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleEdit = (appointment) => {
    setForm({
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,
      reason: appointment.reason || '',
      status: appointment.status
    })
    setEditingId(appointment._id)
    setMessage('')
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Delete failed')

      setMessage('Appointment deleted successfully!')
      fetchAppointments()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const cancelEdit = () => {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>AppointEase</h2>
            <p>Smart Appointment Manager</p>
          </div>
        </div>
        <span className="header-label">APPOINTMENT DASHBOARD</span>
      </header>

      <main className="container">
        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR SCHEDULE, SIMPLIFIED</p>
            <h1>Manage Appointments</h1>
            <p className="subtitle">Create, organize and manage your appointments in one place.</p>
          </div>
          <div className="date-card">
            <span>📅</span>
            <div>
              <strong>{new Date().toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}</strong>
              <small>Today's date</small>
            </div>
          </div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span className="stat-icon purple">▦</span>
            <div>
              <p>Total Appointments</p>
              <h2>{appointments.length}</h2>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon orange">◷</span>
            <div>
              <p>Pending</p>
              <h2>{appointments.filter(a => a.status === 'Pending').length}</h2>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon green">✓</span>
            <div>
              <p>Confirmed</p>
              <h2>{appointments.filter(a => a.status === 'Confirmed').length}</h2>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon red">×</span>
            <div>
              <p>Cancelled</p>
              <h2>{appointments.filter(a => a.status === 'Cancelled').length}</h2>
            </div>
          </div>
        </section>

        {message && <div className="message">{message}</div>}

        <section className="content-grid">
          <div className="panel form-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">APPOINTMENT DETAILS</p>
                <h2>{editingId ? 'Edit Appointment' : 'Add New Appointment'}</h2>
              </div>
              <span className="heading-icon">＋</span>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Patient Name</label>
              <input name="patientName" value={form.patientName} onChange={handleChange} placeholder="Enter patient name" required />

              <label>Doctor Name</label>
              <input name="doctorName" value={form.doctorName} onChange={handleChange} placeholder="Enter doctor name" required />

              <div className="field-row">
                <div>
                  <label>Appointment Date</label>
                  <input type="date" name="appointmentDate" value={form.appointmentDate} onChange={handleChange} required />
                </div>
                <div>
                  <label>Appointment Time</label>
                  <input type="time" name="appointmentTime" value={form.appointmentTime} onChange={handleChange} required />
                </div>
              </div>

              <label>Reason for Visit</label>
              <textarea name="reason" value={form.reason} onChange={handleChange} placeholder="Enter appointment reason" rows="3" />

              {editingId && (
                <>
                  <label>Status</label>
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option>Pending</option>
                    <option>Confirmed</option>
                    <option>Cancelled</option>
                  </select>
                </>
              )}

              <button className="submit-btn" type="submit">
                {editingId ? 'Save Changes' : '+ Add Appointment'}
              </button>

              {editingId && (
                <button className="cancel-btn" type="button" onClick={cancelEdit}>
                  Cancel Editing
                </button>
              )}
            </form>
          </div>

          <div className="panel appointments-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">YOUR BOOKINGS</p>
                <h2>All Appointments</h2>
              </div>
              <span className="count">{appointments.length} Total</span>
            </div>

            {loading ? (
              <p className="empty">Loading appointments...</p>
            ) : appointments.length === 0 ? (
              <p className="empty">No appointments yet. Add your first appointment!</p>
            ) : (
              <div className="appointment-list">
                {appointments.map(appointment => (
                  <div className="appointment-card" key={appointment._id}>
                    <div className="appointment-top">
                      <div className="avatar">
                        {appointment.patientName.charAt(0).toUpperCase()}
                      </div>
                      <div className="patient-info">
                        <h3>{appointment.patientName}</h3>
                        <p>{appointment.doctorName}</p>
                      </div>
                      <span className={`status ${appointment.status.toLowerCase()}`}>
                        {appointment.status}
                      </span>
                    </div>

                    <div className="appointment-details">
                      <span>📅 {appointment.appointmentDate}</span>
                      <span>◷ {appointment.appointmentTime}</span>
                    </div>

                    {appointment.reason && (
                      <p className="reason">{appointment.reason}</p>
                    )}

                    <div className="actions">
                      <button onClick={() => handleEdit(appointment)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete(appointment._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <footer>
          <p>AppointEase · Smart Appointment Manager</p>
          <span>Powered by your own appointment management system</span>
        </footer>
      </main>
    </div>
  )
}

export default App
