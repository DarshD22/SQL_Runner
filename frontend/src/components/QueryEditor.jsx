import { useState } from 'react';

export default function QueryEditor({ sql, setSql, onRunQuery, loading }) {
  const [activeTemplate, setActiveTemplate] = useState(null);

  // Quick query templates
  const templates = [
    { label: 'Select All', query: 'SELECT * FROM Customers LIMIT 10;' },
    { label: 'Count Rows', query: 'SELECT COUNT(*) as total FROM Customers;' },
    { label: 'Join Tables', query: 'SELECT c.*, o.* FROM Customers c JOIN Orders o ON c.customer_id = o.customer_id LIMIT 10;' },
    { label: 'Group By', query: 'SELECT country, COUNT(*) as count FROM Customers GROUP BY country;' },
  ];

  const handleTemplateClick = (template) => {
    setSql(template.query);
    setActiveTemplate(template.label);
  };

  const handleKeyDown = (e) => {
    // Run query on Ctrl/Cmd + Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunQuery();
    }

    // Tab key handling for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = sql.substring(0, start) + '  ' + sql.substring(end);
      setSql(newValue);
      
      // Set cursor position after tab
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-gray-900">Query Editor</h2>
        <span className="text-xs text-gray-500">Press Ctrl+Enter to run</span>
      </div>

      {/* SQL Textarea */}
      <textarea
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full h-40 p-3 border rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-gray-50"
        placeholder="Enter your SQL query here...&#10;Example: SELECT * FROM Customers LIMIT 10;"
        spellCheck={false}
      />

      {/* Quick Templates */}
      <div className="mt-3 flex flex-wrap gap-2">
        {templates.map((template) => (
          <button
            key={template.label}
            onClick={() => handleTemplateClick(template)}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
              activeTemplate === template.label
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
            }`}
          >
            {template.label}
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={onRunQuery}
          disabled={loading || !sql.trim()}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2 shadow-sm"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Running...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Run Query
            </>
          )}
        </button>

        <button
          onClick={() => setSql('')}
          className="px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Clear
        </button>

        <button
          onClick={() => {
            const formatted = sql
              .replace(/SELECT/gi, 'SELECT\n  ')
              .replace(/FROM/gi, '\nFROM')
              .replace(/WHERE/gi, '\nWHERE')
              .replace(/JOIN/gi, '\nJOIN')
              .replace(/GROUP BY/gi, '\nGROUP BY')
              .replace(/ORDER BY/gi, '\nORDER BY')
              .replace(/LIMIT/gi, '\nLIMIT');
            setSql(formatted);
          }}
          className="px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          title="Format SQL"
        >
          Format
        </button>
      </div>
    </div>
  );
}