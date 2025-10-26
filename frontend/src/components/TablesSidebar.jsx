import { useState, useEffect } from 'react';
import { getTables } from '../services/sqlRunner';
import TablePreview from './TablePreview';
import Loading from './Loading';

export default function TablesSidebar({ onTableClick }) {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const tableList = await getTables();
      setTables(tableList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTableClick = (tableName) => {
    setSelectedTable(tableName);
    if (onTableClick) {
      onTableClick(tableName);
    }
  };

  const insertQuickQuery = (tableName, type) => {
    if (onTableClick) {
      let query = '';
      switch (type) {
        case 'select':
          query = `SELECT * FROM ${tableName} LIMIT 10;`;
          break;
        case 'count':
          query = `SELECT COUNT(*) as total FROM ${tableName};`;
          break;
        case 'describe':
          query = `PRAGMA table_info(${tableName});`;
          break;
        default:
          query = `SELECT * FROM ${tableName} LIMIT 10;`;
      }
      onTableClick(tableName, query);
    }
  };

  if (loading) {
    return (
      <aside className="w-64 bg-white border-r overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-3 text-gray-900">Tables</h2>
          <Loading size="sm" message="Loading tables..." />
        </div>
      </aside>
    );
  }

  if (error) {
    return (
      <aside className="w-64 bg-white border-r overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-3 text-gray-900">Tables</h2>
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
            {error}
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-white border-r overflow-y-auto flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Tables</h2>
          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded">
            {tables.length}
          </span>
        </div>
        
        {tables.length === 0 ? (
          <p className="text-sm text-gray-500">No tables found</p>
        ) : (
          <div className="space-y-1">
            {tables.map((table) => (
              <div key={table} className="group">
                <button
                  onClick={() => handleTableClick(table)}
                  className={`w-full text-left px-3 py-2 rounded text-sm transition-colors flex items-center justify-between ${
                    selectedTable === table
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    {table}
                  </span>
                  {selectedTable === table && (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                
                {/* Quick action buttons on hover */}
                {selectedTable === table && (
                  <div className="ml-3 mt-1 flex gap-1">
                    <button
                      onClick={() => insertQuickQuery(table, 'select')}
                      className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
                      title="SELECT *"
                    >
                      SELECT
                    </button>
                    <button
                      onClick={() => insertQuickQuery(table, 'count')}
                      className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
                      title="COUNT"
                    >
                      COUNT
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Table Preview Section */}
      {selectedTable && (
        <div className="flex-1 overflow-y-auto">
          <TablePreview tableName={selectedTable} />
        </div>
      )}
    </aside>
  );
}