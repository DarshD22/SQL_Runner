import { api } from './api';

// Types
export interface QueryRequest {
  sql: string;
}

export interface QueryResult {
  columns: string[];
  rows: any[][];
  row_count: number;
  message?: string;
}

export interface TableListResponse {
  tables: string[];
}

export interface ColumnSchema {
  column: string;
  type: string;
}

export interface TableDetail {
  table: string;
  schema: ColumnSchema[];
  preview_rows: Record<string, any>[];
}

export interface QueryHistoryItem {
  id: number;
  sql_text: string;
  created_at: string;
}

export interface QueryHistoryResponse {
  history: QueryHistoryItem[];
  total: number;
}

/**
 * Execute SQL query
 */
export async function runQuery(sql: string): Promise<QueryResult> {
  const response = await api.post<QueryResult>('/api/query/run', { sql });
  return response;
}

/**
 * Get list of all tables
 */
export async function getTables(): Promise<string[]> {
  const response = await api.get<TableListResponse>('/api/tables');
  return response.tables;
}

/**
 * Get table details (schema and preview rows)
 */
export async function getTableInfo(tableName: string): Promise<TableDetail> {
  const response = await api.get<TableDetail>(`/api/tables/${tableName}`);
  return response;
}

/**
 * Get query history for current user
 */
export async function getHistory(limit?: number): Promise<QueryHistoryResponse> {
  const queryParams = limit ? `?limit=${limit}` : '';
  const response = await api.get<QueryHistoryResponse>(`/api/history${queryParams}`);
  return response;
}

/**
 * Delete specific query from history
 */
export async function deleteHistoryItem(historyId: number): Promise<void> {
  await api.delete(`/api/history/${historyId}`);
}

/**
 * Clear all query history for current user
 */
export async function clearHistory(): Promise<{ message: string; deleted_count: number }> {
  const response = await api.delete<{ message: string; deleted_count: number }>('/api/history');
  return response;
}

/**
 * Export query results to CSV format
 */
export function exportToCSV(result: QueryResult, filename: string = 'query_results.csv'): void {
  if (!result || !result.columns || !result.rows) {
    console.error('Invalid result data for CSV export');
    return;
  }

  // Create CSV header
  const header = result.columns.join(',');
  
  // Create CSV rows
  const rows = result.rows.map(row => 
    row.map(cell => {
      // Handle null values
      if (cell === null || cell === undefined) return '';
      
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      const cellStr = String(cell);
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(',')
  );
  
  // Combine header and rows
  const csv = [header, ...rows].join('\n');
  
  // Create blob and download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Export query results to JSON format
 */
export function exportToJSON(result: QueryResult, filename: string = 'query_results.json'): void {
  if (!result || !result.columns || !result.rows) {
    console.error('Invalid result data for JSON export');
    return;
  }

  // Convert rows to array of objects
  const data = result.rows.map(row => {
    const obj: Record<string, any> = {};
    result.columns.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
  
  // Create JSON string
  const json = JSON.stringify(data, null, 2);
  
  // Create blob and download
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Common SQL query templates
 */
export const queryTemplates = {
  selectAll: (tableName: string) => `SELECT * FROM ${tableName} LIMIT 10;`,
  countRows: (tableName: string) => `SELECT COUNT(*) as total FROM ${tableName};`,
  describe: (tableName: string) => `PRAGMA table_info(${tableName});`,
  distinctValues: (tableName: string, column: string) => 
    `SELECT DISTINCT ${column} FROM ${tableName} LIMIT 20;`,
  orderBy: (tableName: string, column: string) => 
    `SELECT * FROM ${tableName} ORDER BY ${column} LIMIT 10;`,
  whereClause: (tableName: string, column: string, value: string) => 
    `SELECT * FROM ${tableName} WHERE ${column} = '${value}' LIMIT 10;`,
  join: (table1: string, table2: string, joinColumn: string) =>
    `SELECT * FROM ${table1} JOIN ${table2} ON ${table1}.${joinColumn} = ${table2}.${joinColumn} LIMIT 10;`,
};