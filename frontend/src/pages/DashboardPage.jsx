import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { auth, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [filters, setFilters] = useState({ q: '', status: '' });
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    const { data } = await api.get('/profile');
    setProfile(data);
  };

  const fetchTasks = async () => {
    const { data } = await api.get('/tasks', { params: filters });
    setTasks(data);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [filters]);

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      await api.post('/tasks', newTask);
      setNewTask({ title: '', description: '' });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create task.');
    }
  };

  const updateTaskStatus = async (task, status) => {
    await api.put(`/tasks/${task._id}`, { status });
    fetchTasks();
  };

  const removeTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    fetchTasks();
  };

  const taskCounts = useMemo(
    () =>
      tasks.reduce(
        (acc, task) => {
          acc[task.status] += 1;
          return acc;
        },
        { todo: 0, 'in-progress': 0, done: 0 }
      ),
    [tasks]
  );

  return (
    <div className="max-w-5xl mx-auto mt-8 p-4 space-y-6">
      <header className="bg-white p-4 rounded-xl shadow flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-500">Welcome {profile?.name || auth?.user?.name}</p>
        </div>
        <button onClick={logout} className="px-3 py-2 rounded bg-slate-800 text-white">Logout</button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-4 shadow">Todo: {taskCounts.todo}</div>
        <div className="bg-white rounded-xl p-4 shadow">In progress: {taskCounts['in-progress']}</div>
        <div className="bg-white rounded-xl p-4 shadow">Done: {taskCounts.done}</div>
      </section>

      <section className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-semibold mb-3">Create Task</h2>
        <form className="grid gap-3 sm:grid-cols-3" onSubmit={createTask}>
          <input
            className="border rounded px-3 py-2"
            placeholder="Title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          />
          <input
            className="border rounded px-3 py-2"
            placeholder="Description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
          />
          <button className="bg-blue-600 text-white rounded px-3 py-2">Add Task</button>
        </form>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </section>

      <section className="bg-white p-4 rounded-xl shadow">
        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          <input
            className="border rounded px-3 py-2"
            placeholder="Search by title"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
          <select
            className="border rounded px-3 py-2"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <ul className="space-y-3">
          {tasks.map((task) => (
            <li key={task._id} className="border rounded p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-semibold">{task.title}</h3>
                <p className="text-sm text-slate-600">{task.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="border rounded px-2 py-1"
                  value={task.status}
                  onChange={(e) => updateTaskStatus(task, e.target.value)}
                >
                  <option value="todo">Todo</option>
                  <option value="in-progress">In progress</option>
                  <option value="done">Done</option>
                </select>
                <button onClick={() => removeTask(task._id)} className="bg-red-600 text-white px-3 py-1 rounded">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default DashboardPage;
