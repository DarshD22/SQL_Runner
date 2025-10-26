import { useState } from 'react';
import { exportToCSV, exportToJSON } from '../services/sqlRunner';

export default function ResultsTable({ result }) {
  const [showExportMenu, setShowExportMenu] = useState(false);

  if (!result) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-gray-500">No results yet. Run a query to see results here.</p>
      </div>
    );
  }

  const handleExport = (format) => {
    if (format === 'csv') {
      exportToCSV(result);
    } else if (format === 'json') {
      exportToJSON(result);
    }
    setShowExportMenu(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">Query Results</h2>
          <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
            {result.row_count} {result.row_count === 1 ? 'row' : 'rows'}
          </span>
        </div>

        {/* Export Button */}
        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export
          </button>

          {/* Export Dropdown */}
          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border z-10">
              <button
                onClick={() => handleExport('csv')}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg transition-colors"
              >
                Export as CSV
              </button>
              <button
                onClick={() => handleExport('json')}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg transition-colors"
              >
                Export as JSON
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Message (if any) */}
      {result.message && (
        <div className="p-4 bg-green-50 border-b border-green-200">
          <p className="text-sm text-green-700">{result.message}</p>
        </div>
      )}

      {/* Table */}
      {result.columns && result.columns.length > 0 ? (
        <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {result.columns.map((col, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-r last:border-r-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {result.rows && result.rows.length > 0 ? (
                result.rows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-gray-50 transition-colors">
                    {row.map((cell, cellIdx) => (
                      <td 
                        key={cellIdx} 
                        className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap border-r last:border-r-0"
                      >
                        {cell === null || cell === undefined ? (
                          <span className="text-gray-400 italic font-mono text-xs">NULL</span>
                        ) : typeof cell === 'boolean' ? (
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            cell ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {cell.toString()}
                          </span>
                        ) : typeof cell === 'number' ? (
                          <span className="font-mono">{cell}</span>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td 
                    colSpan={result.columns.length} 
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No data returned
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-8 text-center text-gray-500">
          <p>Query executed successfully but returned no data.</p>
        </div>
      )}
    </div>
  );
}