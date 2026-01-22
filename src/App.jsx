import { useState, useEffect } from "react"
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import Layout from "./components/Layout"
import TestCasesSection from "./components/TestCasesSection"
import LogsSection from "./components/LogsSection"
import ReportSection from "./components/ReportSection"
import Dashboard from "./components/Dashboard"
import Issues from "./components/Issues"
import IssueDetail from "./components/IssueDetail"
import Settings from "./components/Settings"
import Login from "./components/Login"
import Register from "./components/Register"
import NotFound from "./components/NotFound"
import Workspaces from "./components/Workspaces"
import BoardList from "./components/BoardList"
import IssuesList from "./components/IssuesList"
import ProtectedRoute from "./components/ProtectedRoute"
import { Toaster } from "./components/Toaster"
import axios from "axios"

function App() {
  const [section, setSection] = useState(null)
  const [testCases, setTestCases] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [logs, setLogs] = useState("")
  const [reportUrl, setReportUrl] = useState(null)
  const [githubTestUrl, setGithubTestUrl] = useState(null)
  const [githubReportUrl, setGithubReportUrl] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchTestCases = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${API_URL}/api/test-cases`)
      console.log("Backend response:", res.data)
      // Normalize response into an array of test cases
      const normalized = Array.isArray(res.data)
        ? res.data
        : (Array.isArray(res.data?.items)
            ? res.data.items
            : (Array.isArray(res.data?.testCases)
                ? res.data.testCases
                : (Array.isArray(res.data?.data) ? res.data.data : [])))
      console.log("Normalized testCases count:", normalized.length)
      setTestCases(normalized)
      // navigate to tickets view when fetching from Dashboard quick action
      setSection("testCases")
      // ensure route shows tickets
      navigate('/tickets')
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Failed to load test cases')
    }
    setLoading(false)
  }

  const generateTests = async () => {
    setLoading(true)
    try {
      const res = await axios.post(`${API_URL}/api/generate-tests-from-cases`)
      setTestCases(res.data)
      alert("✅ Playwright tests generated successfully!")
      setSection("testCases")
    } catch (err) {
      alert("Error generating tests")
    }
    setLoading(false)
  }

  const saveGeneratedTests = async () => {
    setLoading(true)
    try {
      const res = await axios.post(`${API_URL}/api/save-generated-tests`)
      alert(`💾 ${res.data.count} test files saved`)
    } catch (err) {
      alert("Error saving test files")
    }
    setLoading(false)
  }

  const runTests = async () => {
    setLoading(true)
    try {
      const res = await axios.post(`${API_URL}/api/run-playwright-tests`)
      setLogs(res.data.stdout || "")
      setReportUrl(res.data.reportPath)
      setGithubTestUrl(res.data.githubTestUrl)
      setGithubReportUrl(res.data.githubReportUrl)
      setSection("logs")
      if (res.data.githubTestUrl && res.data.githubReportUrl) {
        alert(`Tests sent to GitHub!\n` + `Test: ${res.data.githubTestUrl}\n` + `Report: ${res.data.githubReportUrl}`)
      }
    } catch (err) {
      alert("Error running tests")
    }
    setLoading(false)
  }

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // If user lands directly on #/tickets (refresh or deep link), auto-fetch
    const onTickets = location.pathname === '/tickets'
    if (onTickets && (!testCases || testCases.length === 0) && !loading) {
      fetchTestCases()
    }
  }, [location.pathname])

  return (
    <>
      <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Redirect root to login */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      
      {/* Protected routes - Dashboard mantido mas não acessível via navegação */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard onAction={(action) => {
                if (action === 'fetchTestCases') fetchTestCases()
                if (action === 'showTickets') { fetchTestCases(); navigate('/tickets') }
                if (action === 'runAllTests') runTests()
                if (action === 'createManualTest') alert('Create Manual Test not implemented yet')
              }} />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspaces"
        element={
          <ProtectedRoute>
            <Layout>
              <Workspaces />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspace/:workspaceId"
        element={
          <ProtectedRoute>
            <Layout>
              <BoardList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspace/:workspaceId/board/:boardId"
        element={
          <ProtectedRoute>
            <Layout>
              <IssuesList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/issues"
        element={
          <ProtectedRoute>
            <Layout>
              <Issues />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/issues/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <IssueDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets"
        element={
          <ProtectedRoute>
            <Layout>
              <TestCasesSection testCases={testCases} />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/logs"
        element={
          <ProtectedRoute>
            <Layout>
              <LogsSection logs={logs} onShowReport={() => navigate('/report')} />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/report"
        element={
          <ProtectedRoute>
            <Layout>
              <ReportSection reportUrl={reportUrl} githubTestUrl={githubTestUrl} githubReportUrl={githubReportUrl} />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        }
      />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster />
    </>
  )
}

export default App
