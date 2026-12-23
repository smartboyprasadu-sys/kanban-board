import { useState, useEffect } from 'react'
import './App.css'
import { saveTasks, loadTasks } from './database'
import Dashboard from './Dashboard'
import Sidebar from './sidebar'
import Projects from './projects'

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
    tasks: [{ id: 3, title: 'Setup TypeScript', priority: 'High' }],
  },
  {
    id: 'done',
    title: 'DONE',
    tasks: [{ id: 4, title: 'Setup Vite', priority: 'Low' }],
  },
]

function App() {
  const [activePage, setActivePage] = useState('My Workspace')
const [searchText, setSearchText] = useState('')
const [priorityFilter, setPriorityFilter] = useState('All')
 const [columns, setColumns] = useState<Column[]>(initialColumns)
const [past, setPast] = useState<Column[][]>([])
const [future, setFuture] = useState<Column[][]>([])
  const [loaded, setLoaded] = useState(false)
  const [themeColor, setThemeColor] = useState('#B7FF35')

  useEffect(() => {
    loadTasks().then((savedTasks) => {
      if (savedTasks) setColumns(savedTasks)
      setLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (loaded) saveTasks(columns)
  }, [columns, loaded])

  const addTask = () => {
    const title = window.prompt('Enter task name:')
    if (!title || !title.trim()) return

    setColumns((prev) =>
      prev.map((col) =>
        col.id === 'todo'
          ? {
              ...col,
              tasks: [
                ...col.tasks,
                { id: Date.now(), title: title.trim(), priority: 'Low' },
              ],
            }
          : col
      )
    )
  }

  const editTask = (task: Task) => {
    const newTitle = window.prompt('Edit task name:', task.title)
    if (!newTitle || !newTitle.trim()) return

    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        tasks: col.tasks.map((t) =>
          t.id === task.id ? { ...t, title: newTitle.trim() } : t
        ),
      }))
    )
  }

  const deleteTask = (taskId: number) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        tasks: col.tasks.filter((t) => t.id !== taskId),
      }))
    )
  }

  const moveTask = (taskId: number, columnId: string) => {
    setColumns((prev) => {
      const movedTask = prev
        .flatMap((col) => col.tasks)
        .find((t) => t.id === taskId)
      if (!movedTask) return prev

      return prev.map((col) => {
        const others = col.tasks.filter((t) => t.id !== taskId)
        return {
          ...col,
          tasks: col.id === columnId ? [...others, movedTask] : others,
        }
      })
    })
  }

  return (
    <>
  <Sidebar
    active={activePage}
    onNavigate={setActivePage}
  />

  <main
  className="app"
  style={{ '--theme-color': themeColor } as React.CSSProperties}
>
  {activePage === 'My Projects' && <Projects />}
  {activePage === 'My Tasks' && (
  <div className="tasks-page">
    <h1>My Tasks</h1>
    <p>Manage all your tasks here.</p>
  </div>
)}


{activePage === 'Settings' && (
  <div className="settings-page">
    <h1>Settings</h1>
    <p>Manage your workspace settings here.</p>

<div className="settings-card">
  <h2>Profile Settings</h2>
  <p>Name: Prasad</p>
  <p>Role: B.Tech CSE Student</p>
  <p>Workspace: My Kanban Board</p>
</div>

<div className="settings-card">
  <h2>Themes & Colors 🎨</h2>
  <p>Choose your favourite theme</p>

  <div className="theme-options">
  <button onClick={() => setThemeColor('#B7FF35')}>🟢 Neon Green</button>
  <button onClick={() => setThemeColor('#38BDF8')}>🔵 Ocean Blue</button>
  <button onClick={() => setThemeColor('#A78BFA')}>🟣 Royal Purple</button>
  <button onClick={() => setThemeColor('#FB7185')}>🌸 Rose Pink</button>
</div>
</div>
</div>
)}

      <header className="navbar">
        <h1>KANBAN<span>.</span></h1>
        <button onClick={addTask}>+ New Task</button>
      </header>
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

<select
  value={priorityFilter}
  onChange={(e) => setPriorityFilter(e.target.value)}
>
  <option value="All">All Priorities</option>
  <option value="High">High</option>
  <option value="Medium">Medium</option>
  <option value="Low">Low</option>
</select>

<p className="task-summary">
  High Priority: {columns.reduce(
    (sum, col) => sum + col.tasks.filter(
      task => task.priority === 'High'
    ).length, 0
  )}
</p>

<p className="task-summary">
  Medium Priority: {columns.reduce(
    (sum, col) => sum + col.tasks.filter(
      task => task.priority === 'Medium'
    ).length, 0
  )}
</p>

<p className="task-summary">
  Low Priority: {columns.reduce(
    (sum, col) => sum + col.tasks.filter(
      task => task.priority === 'Low'
    ).length, 0
  )}
</p>
<Dashboard columns={columns} />
  </>
)}
      

      {activePage === 'My Projects' && <Projects />}

      <section className="board-heading">
        <div>
          <p>WORKSPACE / PROJECTS</p>
          <h2>My Workspace</h2>
          <span>Manage your tasks efficiently.</span>
        </div>
      </section>

      <section className="board">
        {columns.map((column) => ({
  ...column,
  tasks: column.tasks.filter((task) => {
  const matchesSearch = task.title
    .toLowerCase()
    .includes(searchText.toLowerCase())

  const matchesPriority =
    priorityFilter === 'All' || task.priority === priorityFilter

  return matchesSearch && matchesPriority
}),
})).map((column) => (
          <div
            className="column"
            key={column.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              moveTask(Number(e.dataTransfer.getData('taskId')), column.id)
            }}
          >
            <h3>{column.title} <span>{column.tasks.length}</span></h3>

            {column.tasks.map((task) => (
              <article
                className="task"
                key={task.id}
                draggable
                onDragStart={(e) =>
                  e.dataTransfer.setData('taskId', String(task.id))
                }
              >
                <h4>{task.title}</h4>
                <span className="priority">{task.priority}</span>
                <button onClick={() => editTask(task)}>Edit</button>
                <button onClick={() => deleteTask(task.id)}>Delete</button>
              </article>
            ))}
          </div>
        ))}
      </section>
    </main>
    </>
  )
}

export default App
