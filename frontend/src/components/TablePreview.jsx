import { useState, useEffect } from 'react';
import { getTableInfo } from '../services/sqlRunner';
import Loading from './Loading';

export default function TablePreview({ tableName }) {
  const [tableDetails, setTableDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (tableName) {
      fetchTableDetails();
    }
  }, [tableName]);

  const fetchTableDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const details = await getTableInfo(tableName);
      setTableDetails(details);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <Loading size="sm" message="Loading schema..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
          {error}
        </div>
      </div>
    );
  }

  if (!tableDetails) {
    return null;
  }

  return (
    <div className="p-4 border-t">
      <h3 className="font-semibold text-sm text-gray-900 mb-3 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {tableDetails.table} Schema
      </h3>

      {/* Schema */}
      <div className="space-y-2 mb-4">
        {tableDetails.schema.map((col, idx) => (
          <div key={idx} className="flex justify-between items-start text-xs bg-gray-50 p-2 rounded">
            <span className="font-mono text-gray-700 font-medium">{col.column}</span>
            <span className="text-gray-500 text-[10px] uppercase font-semibold">{col.type}</span>
          </div>
        ))}
      </div>

      {/* Preview Toggle */}
      <button
        onClick={() => setShowPreview(!showPreview)}
        className="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded text-xs font-medium hover:bg-gray-200 transition-colors flex items-center justify-between"
      >
        <span>Preview Data</span>
        <svg 
          className={`w-4 h-4 transition-transform ${showPreview ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Preview Data */}
      {showPreview && tableDetails.preview_rows && (
        <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
          {tableDetails.preview_rows.length > 0 ? (
            tableDetails.preview_rows.map((row, rowIdx) => (
              <div key={rowIdx} className="bg-white border rounded p-2 text-xs">
                <div className="font-semibold text-gray-600 mb-1 text-[10px]">Row {rowIdx + 1}</div>
                {Object.entries(row).map(([key, value], colIdx) => (
                  <div key={colIdx} className="flex justify-between py-0.5">
                    <span className="text-gray-500 font-mono">{key}:</span>
                    <span className="text-gray-900 font-medium ml-2 truncate">
                      {value === null ? (
                        <span className="text-gray-400 italic">NULL</span>
                      ) : (
                        String(value)
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 text-center py-4">No preview data available</p>
          )}
        </div>
      )}
    </div>
  );
}