
import { useEffect, useState } from 'react'
import "./projects.css";

type Project = {
  id: number
  name: string
  status: string
  progress: number
}

const defaultProjects: Project[] = [
  {
    id: 1,
    name: 'Kanban Board',
    status: 'In Progress',
    progress: 60,
  },
  {
    id: 2,
    name: 'Portfolio Website',
    status: 'Completed',
    progress: 100,
  },
]

function Projects() {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem('kanban-projects')
      return saved ? JSON.parse(saved) : defaultProjects
    } catch {
      return defaultProjects
    }
  })

  useEffect(() => {
    localStorage.setItem(
      'kanban-projects',
      JSON.stringify(projects)
    )
  }, [projects])

  const addProject = () => {
    const name = window.prompt('Enter project name:')

    if (!name?.trim()) return

    const newProject: Project = {
      id: Date.now(),
      name: name.trim(),
      status: 'Not Started',
      progress: 0,
    }

    setProjects((prev) => [...prev, newProject])
  }

  const editProject = (id: number) => {
    const project = projects.find((item) => item.id === id)
    if (!project) return

    const newName = window.prompt(
      'Edit project name:',
      project.name
    )

    if (!newName?.trim()) return

    setProjects((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, name: newName.trim() }
          : item
      )
    )
  }

  const deleteProject = (id: number) => {
    if (!window.confirm('Delete this project?')) return

    setProjects((prev) =>
      prev.filter((item) => item.id !== id)
    )
  }

  const updateProgress = (
    id: number,
    progress: number
  ) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== id) return project

        return {
          ...project,
          progress,
          status:
            progress === 100
              ? 'Completed'
              : progress === 0
                ? 'Not Started'
                : 'In Progress',
        }
      })
    )
  }

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div>
          <h1>My Projects</h1>
          <p>Manage all your projects in one place.</p>
        </div>

        <button onClick={addProject}>
          + New Project
        </button>
      </div>

      <div className="projects-grid">
        {projects.map((project) => (
          <div className="project-card" key={project.id}>
            <h2>{project.name}</h2>

            <p className="project-status">
              {project.status}
            </p>

            <div className="project-progress">
              <div
                style={{ width: `${project.progress}%` }}
              />
            </div>

            <b>{project.progress}% Complete</b>

            <div className="progress-controls">
              <label htmlFor={`progress-${project.id}`}>
                Update progress
              </label>

              <input
                id={`progress-${project.id}`}
                type="range"
                min="0"
                max="100"
                step="5"
                value={project.progress}
                onChange={(e) =>
                  updateProgress(
                    project.id,
                    Number(e.target.value)
                  )
                }
              />
            </div>

            <div className="project-actions">
              <button onClick={() => editProject(project.id)}>
                Edit
              </button>

              <button onClick={() => deleteProject(project.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <p className="empty-projects">
          No projects yet. Click New Project to get started.
        </p>
      )}
    </div>
  )
}

export default Projects
