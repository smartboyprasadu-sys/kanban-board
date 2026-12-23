import { openDB } from 'idb'

const dbPromise = openDB('kanban-database', 1, {
  upgrade(db) {
    db.createObjectStore('tasks')
  },
})

export async function saveTasks(tasks: unknown) {
  const db = await dbPromise
  await db.put('tasks', tasks, 'board')
}

export async function loadTasks() {
  const db = await dbPromise
  return await db.get('tasks', 'board')
}