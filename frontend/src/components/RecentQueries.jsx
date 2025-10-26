import { useState, useEffect } from 'react';
import { getHistory, deleteHistoryItem, clearHistory } from '../services/sqlRunner';
import Loading from './Loading';

export default function RecentQueries({ onQueryClick, refreshTrigger }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getHistory(20);
      setHistory(data.history);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteHistoryItem(id);
      setHistory(history.filter(item => item.id !== id));
    } catch (err) {
      console.error('Failed to delete history item:', err);
    }
  };

  const handleClearAll = async () => {
    try {
      await clearHistory();
      setHistory([]);
      setShowClearConfirm(false);
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <aside className="w-64 bg-white border-l overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-3 text-gray-900">Recent Queries</h2>
          <Loading size="sm" message="Loading history..." />
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-white border-l overflow-y-auto flex flex-col">
      <div className="p-4 border-b flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Recent Queries</h2>
          {history.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="text-xs text-red-600 hover:text-red-700 font-medium"
              title="Clear all history"
            >
              Clear
            </button>
          )}
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 p-2 rounded mb-3">
            {error}
          </div>
        )}

        {/* Clear confirmation dialog */}
        {showClearConfirm && (
          <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-800 mb-2">Clear all query history?</p>
            <div className="flex gap-2">
              <button
                onClick={handleClearAll}
                className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
              >
                Yes, clear
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {history.length === 0 ? (
          <div className="text-center py-8">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-gray-500">No query history yet</p>
            <p className="text-xs text-gray-400 mt-1">Run a query to see it here</p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white border rounded hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
            >
              <button
                onClick={() => onQueryClick(item.sql_text)}
                className="w-full text-left p-2"
              >
                <div className="font-mono text-xs text-gray-700 line-clamp-3 mb-1">
                  {item.sql_text}
                </div>
                <div className="text-[10px] text-gray-400">
                  {formatDate(item.created_at)}
                </div>
              </button>

              {/* Delete button */}
              <button
                onClick={(e) => handleDelete(item.id, e)}
                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 bg-white rounded hover:bg-red-50 transition-opacity"
                title="Delete"
              >
                <svg className="w-3 h-3 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}