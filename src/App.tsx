
import { useState, useEffect, type CSSProperties } from 'react'
import './App.css'
import { saveTasks, loadTasks } from './database'
import Dashboard from './Dashboard'
import Sidebar from './sidebar'
import Projects from './projects'
import Auth from './Auth'

type Task = {
  id: number
  title: string
  priority: string
}

type Column = {
  id: string
  title: string
  tasks: Task[]
}

const initialColumns: Column[] = [
  {
    id: 'todo',
    title: 'TO DO',
    tasks: [
      { id: 1, title: 'Design Kanban UI', priority: 'High' },
      { id: 2, title: 'Create project layout', priority: 'Medium' },
    ],
  },
  {
    id: 'progress',
    title: 'IN PROGRESS',
    tasks: [
      { id: 3, title: 'Setup TypeScript', priority: 'High' },
    ],
  },
  {
    id: 'done',
    title: 'DONE',
    tasks: [
      { id: 4, title: 'Setup Vite', priority: 'Low' },
    ],
  },
]

function App() {
  const [authUser, setAuthUser] = useState<string | null>(
    () => localStorage.getItem('kanban-demo-user')
  )

  const [activePage, setActivePage] = useState('My Workspace')
  const [searchText, setSearchText] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')

  const [columns, setColumns] = useState<Column[]>(initialColumns)
  const [past, setPast] = useState<Column[][]>([])
  const [future, setFuture] = useState<Column[][]>([])
  const [loaded, setLoaded] = useState(false)

  const [themeColor, setThemeColor] = useState(() =>
    localStorage.getItem('kanban-theme') || '#B7FF35'
  )

  const [profileName, setProfileName] = useState(() =>
    localStorage.getItem('kanban-profile-name') || 'Prasad'
  )

  // EDIT TASK POPUP STATE
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPriority, setEditPriority] = useState('Low')

  // LOAD TASKS
  useEffect(() => {
    loadTasks()
      .then((savedTasks) => {
        if (savedTasks) setColumns(savedTasks)
        setLoaded(true)
      })
      .catch((error) => {
        console.error('Unable to load tasks:', error)
        setLoaded(true)
      })
  }, [])

  // SAVE TASKS
  useEffect(() => {
    if (loaded) saveTasks(columns)
  }, [columns, loaded])

  useEffect(() => {
    localStorage.setItem('kanban-theme', themeColor)
  }, [themeColor])

  useEffect(() => {
    localStorage.setItem('kanban-profile-name', profileName)
  }, [profileName])

  // LOGOUT
  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?')
    if (!confirmLogout) return

    localStorage.removeItem('kanban-demo-user')
    setAuthUser(null)
  }

  // SAVE CHANGES
  const commitColumns = (nextColumns: Column[]) => {
    setPast((previous) => [...previous.slice(-49), columns])
    setFuture([])
    setColumns(nextColumns)
  }

  // UNDO
  const undo = () => {
    if (past.length === 0) return

    const previous = past[past.length - 1]
    setFuture((current) => [...current, columns])
    setColumns(previous)
    setPast((current) => current.slice(0, -1))
  }

  // REDO
  const redo = () => {
    if (future.length === 0) return

    const next = future[future.length - 1]
    setPast((current) => [...current, columns])
    setColumns(next)
    setFuture((current) => current.slice(0, -1))
  }

  // ADD TASK
  const addTask = () => {
    const title = window.prompt('Enter task name:')
    if (!title || !title.trim()) return

    const selectedPriority = window.prompt(
      'Select priority:\n1. Low\n2. Medium\n3. High',
      '1'
    )

    if (selectedPriority === null) return

    const priorityMap: Record<string, string> = {
      '1': 'Low',
      '2': 'Medium',
      '3': 'High',
    }

    const priority = priorityMap[selectedPriority.trim()]

    if (!priority) {
      alert('Please select 1, 2, or 3')
      return
    }

    const newColumns = columns.map((column) =>
      column.id === 'todo'
        ? {
            ...column,
            tasks: [
              ...column.tasks,
              {
                id: Date.now(),
                title: title.trim(),
                priority,
              },
            ],
          }
        : column
    )

    commitColumns(newColumns)
  }

  // OPEN EDIT POPUP
  const editTask = (task: Task) => {
    setEditingTaskId(task.id)
    setEditTitle(task.title)
    setEditPriority(task.priority)
    setShowEditModal(true)
  }

  // SAVE EDITED TASK
  const saveEditedTask = () => {
    if (!editTitle.trim()) {
      alert('Please enter task name')
      return
    }

    const newColumns = columns.map((column) => ({
      ...column,
      tasks: column.tasks.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title: editTitle.trim(),
              priority: editPriority,
            }
          : task
      ),
    }))

    commitColumns(newColumns)
    setShowEditModal(false)
    setEditingTaskId(null)
  }

  // DELETE TASK
  const deleteTask = (taskId: number) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmDelete) return

    const newColumns = columns.map((column) => ({
      ...column,
      tasks: column.tasks.filter((task) => task.id !== taskId),
    }))

    commitColumns(newColumns)
  }

  // DRAG AND DROP
  const moveTask = (taskId: number, columnId: string) => {
    const movedTask = columns
      .flatMap((column) => column.tasks)
      .find((task) => task.id === taskId)

    if (!movedTask) return

    const currentColumn = columns.find((column) =>
      column.tasks.some((task) => task.id === taskId)
    )

    if (currentColumn?.id === columnId) return

    const newColumns = columns.map((column) => {
      const remainingTasks = column.tasks.filter(
        (task) => task.id !== taskId
      )

      return {
        ...column,
        tasks:
          column.id === columnId
            ? [...remainingTasks, movedTask]
            : remainingTasks,
      }
    })

    commitColumns(newColumns)
  }

  // SEARCH AND FILTER
  const filteredColumns = columns.map((column) => ({
    ...column,
    tasks: column.tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchText.toLowerCase())

      const matchesPriority =
        priorityFilter === 'All' ||
        task.priority === priorityFilter

      return matchesSearch && matchesPriority
    }),
  }))

  // PRIORITY COUNTS
  const highPriority = columns.reduce(
    (sum, column) =>
      sum + column.tasks.filter((task) => task.priority === 'High').length,
    0
  )

  const mediumPriority = columns.reduce(
    (sum, column) =>
      sum + column.tasks.filter((task) => task.priority === 'Medium').length,
    0
  )

  const lowPriority = columns.reduce(
    (sum, column) =>
      sum + column.tasks.filter((task) => task.priority === 'Low').length,
    0
  )

  if (!authUser) {
    return <Auth onLogin={(name) => setAuthUser(name)} />
  }

  return (
    <>
      <Sidebar
        active={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
      />

      <main
        className="app"
        style={{ '--theme-color': themeColor } as CSSProperties}
      >
        {/* NAVBAR */}

        <header className="navbar">
          <h1>KANBAN<span>.</span></h1>

          <div className="navbar-actions">
            <button onClick={undo} disabled={past.length === 0}>
              ↶ Undo
            </button>

            <button onClick={redo} disabled={future.length === 0}>
              ↷ Redo
            </button>

            <button onClick={addTask}>+ New Task</button>
          </div>
        </header>

        {/* WORKSPACE */}

        {activePage === 'My Workspace' && (
          <>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            <div className="priority-filter">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="task-summary-container">
              <p className="task-summary">High Priority: {highPriority}</p>
              <p className="task-summary">Medium Priority: {mediumPriority}</p>
              <p className="task-summary">Low Priority: {lowPriority}</p>
            </div>

            <Dashboard columns={columns} />

            <section className="board-heading">
              <div>
                <p>WORKSPACE / PROJECTS</p>
                <h2>My Workspace</h2>
                <span>Manage your tasks efficiently.</span>
              </div>
            </section>

            <section className="board">
              {filteredColumns.map((column) => (
                <div
                  className="column"
                  key={column.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const taskId = Number(e.dataTransfer.getData('taskId'))
                    moveTask(taskId, column.id)
                  }}
                >
                  <h3>
                    {column.title}
                    <span>{column.tasks.length}</span>
                  </h3>

                  {column.tasks.map((task) => (
                    <article
                      className="task"
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('taskId', String(task.id))
                      }}
                    >
                      <h4>{task.title}</h4>

                      <span className="priority">{task.priority}</span>

                      <button onClick={() => editTask(task)}>
                        Edit
                      </button>

                      <button onClick={() => deleteTask(task.id)}>
                        Delete
                      </button>
                    </article>
                  ))}
                </div>
              ))}
            </section>
          </>
        )}

        {/* PROJECTS */}

        {activePage === 'My Projects' && <Projects />}

        {/* MY TASKS */}

        {activePage === 'My Tasks' && (
          <div className="tasks-page">
            <h1>My Tasks</h1>
            <p>All your tasks in one place.</p>

            <div className="my-tasks-list">
              {columns.flatMap((column) =>
                column.tasks.map((task) => (
                  <article className="my-task-card" key={task.id}>
                    <div>
                      <h3>{task.title}</h3>
                      <p>Status: {column.title}</p>
                      <span>Priority: {task.priority}</span>
                    </div>

                    <div>
                      <button onClick={() => editTask(task)}>Edit</button>
                      <button onClick={() => deleteTask(task.id)}>Delete</button>
                    </div>
                  </article>
                ))
              )}

              {columns.every((column) => column.tasks.length === 0) && (
                <p>No tasks available. Create a new task!</p>
              )}
            </div>
          </div>
        )}

        {/* SETTINGS */}

        {activePage === 'Settings' && (
          <div className="settings-page">
            <h1>Settings</h1>
            <p>Manage your workspace settings here.</p>

            <div className="settings-card">
              <h2>Profile Settings</h2>
              <label>Your Name</label>

              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your name"
              />

              <p>Role: B.Tech CSE Student</p>
              <p>Workspace: My Kanban Board</p>
            </div>

            <div className="settings-card">
              <h2>Themes & Colors 🎨</h2>
              <p>Choose your favourite theme.</p>

              <div className="theme-options">
                <button
                  className={themeColor === '#B7FF35' ? 'selected-theme' : ''}
                  onClick={() => setThemeColor('#B7FF35')}
                >
                  🟢 Neon Green
                </button>

                <button
                  className={themeColor === '#38BDF8' ? 'selected-theme' : ''}
                  onClick={() => setThemeColor('#38BDF8')}
                >
                  🔵 Ocean Blue
                </button>

                <button
                  className={themeColor === '#A78BFA' ? 'selected-theme' : ''}
                  onClick={() => setThemeColor('#A78BFA')}
                >
                  🟣 Royal Purple
                </button>

                <button
                  className={themeColor === '#FB7185' ? 'selected-theme' : ''}
                  onClick={() => setThemeColor('#FB7185')}
                >
                  🌸 Rose Pink
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT TASK MODAL */}

        {showEditModal && (
          <div
            className="task-modal-overlay"
            onClick={() => setShowEditModal(false)}
          >
            <div
              className="task-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="task-modal-close"
                onClick={() => setShowEditModal(false)}
              >
                ✕
              </button>

              <h2>Edit Task</h2>
              <p>Update your task details.</p>

              <label>Task Name</label>

              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Enter task name"
              />

              <label>Priority</label>

              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value)}
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>

              <div className="task-modal-actions">
                <button
                  className="task-cancel-btn"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="task-create-btn"
                  onClick={saveEditedTask}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  )
}

export default App
