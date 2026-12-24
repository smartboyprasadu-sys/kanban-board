
import './sidebar.css'

type Props = {
  active: string
  onNavigate: (page: string) => void
  onLogout: () => void
}

function Sidebar({ active, onNavigate, onLogout }: Props) {
  const menu = [
    { name: 'My Workspace', icon: '🏠' },
    { name: 'My Projects', icon: '📁' },
    { name: 'My Tasks', icon: '📋' },
  ]

  return (
    <aside className="sidebar">
      <h2 className="sidebar-logo">
        KANBAN<span>.</span>
      </h2>

      <p className="sidebar-label">MENU</p>

      <nav>
        {menu.map((item) => (
          <div
            key={item.name}
            className={`sidebar-item ${
              active === item.name ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.name)}
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div
          className={`sidebar-item ${
            active === 'Settings' ? 'active' : ''
          }`}
          onClick={() => onNavigate('Settings')}
        >
          <span>⚙️</span>
          <span>Settings</span>
        </div>

        <div className="sidebar-item" onClick={onLogout}>
          <span>🚪</span>
          <span>Logout</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
