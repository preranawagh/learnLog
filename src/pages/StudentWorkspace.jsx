import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Loader2, Calendar, FileText, FolderOpen } from 'lucide-react'
import ProgressBar from '../components/ProgressBar'
import FolderTree from '../components/FolderTree'
import { getClassroom, getNodes, updateProgress } from '../api'
import './StudentWorkspace.css'

export default function StudentWorkspace() {
  const { id } = useParams()
  const [classroom, setClassroom] = useState(null)
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [milestone, setMilestone] = useState(null)

  const loadData = useCallback(async () => {
    try {
      const [classroomData, nodesData] = await Promise.all([
        getClassroom(id),
        getNodes(id),
      ])
      setClassroom(classroomData)
      setNodes(nodesData)
    } catch (err) {
      console.error('Failed to load:', err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  async function handleToggle(nodeId, completed) {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, completed } : n)))

    try {
      await updateProgress(nodeId, completed)
      const updatedClassroom = await getClassroom(id)
      setClassroom(updatedClassroom)

      // Check for milestones
      if (completed) {
        const progress = updatedClassroom.progress
        const milestones = [25, 50, 75, 100]
        const hit = milestones.find((m) => progress >= m)
        if (hit && hit > (classroom?.progress || 0)) {
          showMilestone(hit)
        }
      }
    } catch (err) {
      setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, completed: !completed } : n)))
    }
  }

  function showMilestone(pct) {
    const messages = {
      25: "25% - Building momentum.",
      50: "50% - Halfway there. Keep going.",
      75: "75% - Almost there.",
      100: "100% - Completed.",
    }
    setMilestone(messages[pct] || null)
    setTimeout(() => setMilestone(null), 4000)
  }

  if (loading) {
    return (
      <main className="page"><div className="container">
        <div className="dashboard-loading"><Loader2 size={32} className="spin" /><p>Loading content...</p></div>
      </div></main>
    )
  }

  if (!classroom) {
    return (
      <main className="page"><div className="container">
        <div className="empty-state"><h2>Classroom not found</h2></div>
      </div></main>
    )
  }

  const progress = classroom.progress || 0
  const formattedDate = new Date(classroom.created_at).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })

  return (
    <main className="page" id="student-workspace">
      <div className="container">
        {/* Milestone notification */}
        {milestone && (
          <div className="milestone-notification animate-scale-in" key={milestone}>
            {milestone}
          </div>
        )}

        {/* Header */}
        <div className="student-header animate-fade-in-up">
          <div className="student-title-row">
            <h1>{classroom.name}</h1>
          </div>

          {classroom.description && <p className="student-desc">{classroom.description}</p>}

          <div className="student-meta">
            <span className="meta-chip"><Calendar size={14} /> {formattedDate}</span>
            <span className="meta-chip"><FileText size={14} /> {classroom.total_lessons || 0} lessons</span>
            <span className="meta-chip meta-chip-accent">
              <FolderOpen size={14} /> {classroom.completed_lessons || 0} conquered
            </span>
          </div>

          <div className="student-progress-bar">
            <ProgressBar progress={progress} size="lg" />
          </div>
        </div>

        {/* Content */}
        <section className="student-content animate-fade-in-up delay-2">
          <h2 className="section-title">Course Content</h2>
          <div className="tree-container card">
            <FolderTree nodes={nodes} onToggleLesson={handleToggle} />
          </div>
        </section>
      </div>
    </main>
  )
}
