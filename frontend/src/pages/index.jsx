import { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { AuthContext } from './_app';
import Layout from '../components/Layout';
import QueryEditor from '../components/QueryEditor';
import ResultsTable from '../components/ResultsTable';
import TablesSidebar from '../components/TablesSidebar';
import RecentQueries from '../components/RecentQueries';
import Error from '../components/Error';
import { runQuery } from '../services/sqlRunner';

export default function Home() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const [sql, setSql] = useState('SELECT * FROM Customers LIMIT 10;');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshHistory, setRefreshHistory] = useState(0);

  // Protect route - redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  const handleRunQuery = async () => {
    if (!sql.trim()) {
      setError('Please enter a SQL query');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const queryResult = await runQuery(sql);
      setResult(queryResult);
      setRefreshHistory(prev => prev + 1); // Trigger history refresh
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTableClick = (tableName, query) => {
    if (query) {
      setSql(query);
    } else {
      setSql(`SELECT * FROM ${tableName} LIMIT 10;`);
    }
  };

  const handleQueryClick = (queryText) => {
    setSql(queryText);
  };

  if (!user) {
    return null; // Will redirect
  }

  return (
    <Layout>
      <div className="flex h-full">
        {/* Left Sidebar - Tables */}
        <TablesSidebar onTableClick={handleTableClick} />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* Query Editor */}
          <QueryEditor
            sql={sql}
            setSql={setSql}
            onRunQuery={handleRunQuery}
            loading={loading}
          />

          {/* Error Display */}
          {error && (
            <div className="mt-6">
              <Error message={error} onRetry={handleRunQuery} />
            </div>
          )}

          {/* Results Table */}
          {result && (
            <div className="mt-6">
              <ResultsTable result={result} />
            </div>
          )}
        </main>

        {/* Right Sidebar - History */}
        <RecentQueries
          onQueryClick={handleQueryClick}
          refreshTrigger={refreshHistory}
        />
      </div>
    </Layout>
  );
}