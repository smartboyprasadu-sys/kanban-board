
import './Dashboard.css'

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

type Props = {
  columns: Column[]
}

function Dashboard({ columns }: Props) {
  const total = columns.reduce(
    (sum, col) => sum + col.tasks.length,
    0
  )

  const completed =
    columns.find(c => c.id === 'done')?.tasks.length ?? 0

  const progress =
    columns.find(c => c.id === 'progress')?.tasks.length ?? 0

  const todo =
    columns.find(c => c.id === 'todo')?.tasks.length ?? 0

  const stats = [
    { name: 'Total Tasks', value: total, icon: '📋' },
    { name: 'To Do', value: todo, icon: '📝' },
    { name: 'In Progress', value: progress, icon: '⚡' },
    { name: 'Completed', value: completed, icon: '✅' },
  ]

  const percent = total
    ? Math.round((completed / total) * 100)
    : 0

  // Latest 5 tasks
  const recentTasks = columns
    .flatMap(col =>
      col.tasks.map(task => ({
        ...task,
        status: col.title,
      }))
    )
    .slice(-5)
    .reverse()

  return (
    <div className="dashboard">

      {/* DASHBOARD HEADING */}

      <div className="dash-heading">
        <div>
          <p>MY WORKSPACE</p>
          <h1>Welcome back, Prasad! 👋</h1>
          <span>Here is your project overview.</span>
        </div>

        <div className="dash-logo">
          KANBAN.
        </div>
      </div>

      {/* STAT CARDS */}

      <div className="stats-grid">
        {stats.map(stat => (
          <div className="stat-card" key={stat.name}>
            <span>{stat.icon}</span>
            <p>{stat.name}</p>
            <h2>{stat.value}</h2>
          </div>
        ))}
      </div>

      {/* ANALYTICS */}

      <div className="analytics-grid">

        {/* TASK OVERVIEW */}

        <div className="analytics-card">
          <h2>Task Overview</h2>
          <p>Your current task distribution</p>

          {[
            { name: 'To Do', value: todo },
            { name: 'In Progress', value: progress },
            { name: 'Completed', value: completed },
          ].map(item => (
            <div className="bar-row" key={item.name}>
              <span>{item.name}</span>

              <div className="bar-bg">
                <div
                  className="bar-fill"
                  style={{
                    width: `${
                      total
                        ? (item.value / total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <b>{item.value}</b>
            </div>
          ))}
        </div>

        {/* COMPLETION RATE */}

        <div className="analytics-card">
          <h2>Completion Rate</h2>

          <div
            className="donut"
            style={{
              background: `conic-gradient(
                var(--theme-color, #B7FF35) ${percent}%,
                #303735 ${percent}% 100%
              )`,
            }}
          >
            <div className="donut-inner">
              <h2>{percent}%</h2>
              <span>Completed</span>
            </div>
          </div>
        </div>

      </div>

      {/* RECENT TASKS */}

      <div className="analytics-card recent-card">
        <h2>Recent Tasks</h2>

        {recentTasks.length > 0 ? (
          recentTasks.map(task => (
            <div className="recent-task" key={task.id}>
              <span>{task.title}</span>
              <span>{task.status}</span>
            </div>
          ))
        ) : (
          <p>No tasks available. Create your first task!</p>
        )}

      </div>

    </div>
  )
}

export default Dashboard
