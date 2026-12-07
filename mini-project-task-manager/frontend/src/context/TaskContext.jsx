import { createContext, useCallback, useContext, useReducer } from 'react';
import apiClient from '../api/client.js';

const TaskContext = createContext(null);

const initialState = {
  tasks: [],
  stats: {
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0,
    categories: [],
  },
  filters: {
    search: '',
    status: '',
    priority: '',
    category: 'All',
    sortBy: 'newest',
  },
  loading: false,
  error: '',
};

function taskReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload, error: '' };
    case 'SET_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_TASKS':
      return { ...state, loading: false, tasks: action.payload };
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'RESET_FILTERS':
      return { ...state, filters: initialState.filters };
    case 'UPSERT_TASK': {
      const exists = state.tasks.some((t) => t._id === action.payload._id);
      const tasks = exists
        ? state.tasks.map((t) => (t._id === action.payload._id ? action.payload : t))
        : [action.payload, ...state.tasks];
      return { ...state, tasks };
    }
    case 'REMOVE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t._id !== action.payload),
      };
    case 'CLEAR_ALL':
      return initialState;
    default:
      return state;
  }
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/tasks/stats');
      dispatch({ type: 'SET_STATS', payload: data.stats });
    } catch {
      // Errors are surfaced via main task fetch
    }
  }, []);

  const fetchTasks = useCallback(async (customFilters) => {
    const activeFilters = customFilters || state.filters;
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const params = {};
      if (activeFilters.search?.trim()) params.search = activeFilters.search.trim();
      if (activeFilters.status) params.status = activeFilters.status;
      if (activeFilters.priority) params.priority = activeFilters.priority;
      if (activeFilters.category && activeFilters.category !== 'All') {
        params.category = activeFilters.category;
      }
      if (activeFilters.sortBy) params.sortBy = activeFilters.sortBy;

      const { data } = await apiClient.get('/tasks', { params });
      dispatch({ type: 'SET_TASKS', payload: data.tasks || [] });
    } catch (err) {
      dispatch({
        type: 'SET_ERROR',
        payload: err.response?.data?.message || 'Failed to load tasks.',
      });
    }
  }, [state.filters]);

  const createTask = useCallback(
    async (formDataOrPayload) => {
      const { data } = await apiClient.post('/tasks', formDataOrPayload);
      dispatch({ type: 'UPSERT_TASK', payload: data.task });
      await fetchStats();
      return data.task;
    },
    [fetchStats]
  );

  const updateTask = useCallback(
    async (id, formDataOrPayload) => {
      const { data } = await apiClient.put(`/tasks/${id}`, formDataOrPayload);
      dispatch({ type: 'UPSERT_TASK', payload: data.task });
      await fetchStats();
      return data.task;
    },
    [fetchStats]
  );

  const deleteTask = useCallback(
    async (id) => {
      await apiClient.delete(`/tasks/${id}`);
      dispatch({ type: 'REMOVE_TASK', payload: id });
      await fetchStats();
    },
    [fetchStats]
  );

  const setFilters = useCallback((nextFilters) => {
    dispatch({ type: 'SET_FILTER', payload: nextFilters });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  const clearTasks = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  return (
    <TaskContext.Provider
      value={{
        ...state,
        fetchTasks,
        fetchStats,
        createTask,
        updateTask,
        deleteTask,
        setFilters,
        resetFilters,
        clearTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used inside TaskProvider');
  return context;
}
