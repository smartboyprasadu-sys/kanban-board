import { useState } from 'react'
import './projects.css'

function Projects() {
  const [projects, setProjects] = useState([
    { id: 1, name: 'Kanban Board', status: 'In Progress', progress: 60 },
    { id: 2, name: 'Portfolio Website', status: 'Completed', progress: 100 },
  ])

  const addProject = () => {
    const name = prompt('Enter project name')
    if (!name?.trim()) return

    setProjects(prev => [
      ...prev,
      {
        id: Date.now(),
        name: name.trim(),
        status: 'In Progress',
        progress: 0,
      },
    ])
  }

  return (
    <div className="projects-page">
      <h1>My Projects</h1>
      <p>Manage all your projects in one place.</p>

      <button onClick={addProject}>+ New Project</button>

      <div className="projects-grid">
        {projects.map(project => (
          <div className="project-card" key={project.id}>
            <h2>{project.name}</h2>
            <p>{project.status}</p>
            <div className="project-progress">
              <div style={{ width: `${project.progress}%` }} />
            </div>
            <b>{project.progress}%</b>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Projects
