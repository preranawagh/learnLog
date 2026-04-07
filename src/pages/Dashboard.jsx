import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, KeyRound, Loader2, Target, Clock3 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ClassroomCard from '../components/ClassroomCard'
import CreateClassroomModal from '../components/CreateClassroomModal'
import JoinClassroomModal from '../components/JoinClassroomModal'
import { getClassrooms, createClassroom, deleteClassroom, joinClassroom } from '../api'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [teaching, setTeaching] = useState([])
  const [learning, setLearning] = useState([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)
  const view = searchParams.get('view') || 'all'

  useEffect(() => { loadData() }, [])

  async function loadData() {
    try {
      const data = await getClassrooms()
      setTeaching(data.teaching || [])
      setLearning(data.learning || [])
    } catch (err) {
      console.error('Failed to load classrooms:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(name, description) {
    await createClassroom(name, description)
    await loadData()
  }

  async function handleJoin(code) {
    const result = await joinClassroom(code)
    await loadData()
    return result
  }

  async function handleDelete(id) {
    try {
      await deleteClassroom(id)
      setTeaching((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  if (loading) {
    return (
      <main className="page" id="dashboard-page">
        <div className="container">
          <div className="dashboard-loading">
            <Loader2 size={32} className="spin" />
            <p>Loading your world...</p>
          </div>
        </div>
      </main>
    )
  }

  const isEmpty = teaching.length === 0 && learning.length === 0
  const showDashboardHeader = view === 'all'
  const showTeaching = view === 'all' || view === 'teaching'
  const showLearning = view === 'all' || view === 'learning'
  const isTeachingEmptyView = view === 'teaching' && teaching.length === 0
  const isLearningEmptyView = view === 'learning' && learning.length === 0
  const recentWatches = [...learning]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4)

  return (
    <main className="page" id="dashboard-page">
      <div className="container">
        {showDashboardHeader && (
          <>
            <div className="account-strip animate-fade-in-up">
              <span className="account-meta">{teaching.length} teaching • {learning.length} learning</span>
            </div>

          <div className="dashboard-header animate-fade-in-up">
            <div className="dashboard-header-text">
              <h1 className="dashboard-title">
                Hey, {user?.username || 'Warrior'}
              </h1>
              <p className="dashboard-subtitle">Manage your classes and continue learning from one place.</p>
            </div>

            <div className="dashboard-actions">
              <button className="btn btn-primary" onClick={() => setCreateOpen(true)} id="create-classroom-btn">
                <Plus size={16} /> Create class
              </button>
              <button className="btn btn-secondary" onClick={() => setJoinOpen(true)} id="join-classroom-btn">
                <KeyRound size={16} /> Join class
              </button>
            </div>
          </div>
          </>
        )}

        {showDashboardHeader && recentWatches.length > 0 && (
          <section className="dashboard-section recent-watch-section animate-fade-in-up delay-1">
            <div className="section-heading-row">
              <h2 className="section-heading">Recent Watches</h2>
            </div>
            <div className="recent-watch-row">
              {recentWatches.map((item) => (
                <article key={item.id} className="recent-watch-card">
                  <div className="recent-watch-top">
                    <h3>{item.name}</h3>
                    <span>{item.progress || 0}%</span>
                  </div>
                  <div className="recent-watch-track">
                    <span style={{ width: `${item.progress || 0}%` }} />
                  </div>
                  <p><Clock3 size={12} /> {item.completed_lessons || 0}/{item.total_lessons || 0} lessons completed</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {isTeachingEmptyView ? (
          <div className="empty-state animate-fade-in-up delay-2">
            <div className="empty-icon"><Target size={48} /></div>
            <h2>You've not created any classroom</h2>
            <p>Create a classroom to start teaching.</p>
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={16} /> Create Classroom
              </button>
            </div>
          </div>
        ) : isLearningEmptyView ? (
          <div className="empty-state animate-fade-in-up delay-2">
            <div className="empty-icon"><Target size={48} /></div>
            <h2>You've not joined anything</h2>
            <p>Join a classroom to start learning.</p>
            <div className="empty-actions">
              <button className="btn btn-secondary" onClick={() => setJoinOpen(true)}>
                <KeyRound size={16} /> Join Classroom
              </button>
            </div>
          </div>
        ) : isEmpty ? (
          <div className="empty-state animate-fade-in-up delay-2">
            <div className="empty-icon"><Target size={48} /></div>
            <h2>The journey starts now</h2>
            <p>Create a classroom to teach, or join one to learn.</p>
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={16} /> Create Classroom
              </button>
              <button className="btn btn-secondary" onClick={() => setJoinOpen(true)}>
                <KeyRound size={16} /> Join Classroom
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Teaching Section */}
            {showTeaching && teaching.length > 0 && (
              <section className="dashboard-section animate-fade-in-up delay-1" id="teaching-section">
                <div className="section-heading-row">
                  <h2 className="section-heading">Teaching</h2>
                  <span className="section-count">{teaching.length} class{teaching.length > 1 ? 'es' : ''}</span>
                </div>
                <div className="classroom-grid">
                  {teaching.map((c, i) => (
                    <ClassroomCard key={c.id} classroom={c} variant="teaching" onDelete={handleDelete} index={i} />
                  ))}
                </div>
              </section>
            )}

            {/* Learning Section */}
            {showLearning && learning.length > 0 && (
              <section className="dashboard-section animate-fade-in-up delay-2" id="learning-section">
                <div className="section-heading-row">
                  <h2 className="section-heading">Learning</h2>
                  <span className="section-count">{learning.length} class{learning.length > 1 ? 'es' : ''}</span>
                </div>
                <div className="classroom-grid">
                  {learning.map((c, i) => (
                    <ClassroomCard key={c.id} classroom={c} variant="learning" index={i} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <CreateClassroomModal isOpen={createOpen} onClose={() => setCreateOpen(false)} onSubmit={handleCreate} />
        <JoinClassroomModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} onSubmit={handleJoin} />
      </div>
    </main>
  )
}
