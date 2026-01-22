import React, { useEffect, useState } from 'react'
import { Card, CardContent, Typography, Box, Grid, Button, CircularProgress } from '@mui/material'
import FileCopyIcon from '@mui/icons-material/FileCopy'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import PlayCircleIcon from '@mui/icons-material/PlayCircle'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import axios from 'axios'

const StatCard = ({ stat }) => (
  <Card variant="outlined" sx={{ p: 2 }}>
    <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Box>
        <Typography variant="body2" color="text.secondary">{stat.name}</Typography>
        <Typography variant="h4" sx={{ mt: 1 }}>{stat.value}</Typography>
      </Box>
      <Box sx={{ bgcolor: stat.bg, borderRadius: 1, p: 1 }}>
        <stat.icon sx={{ fontSize: 28, color: stat.color }} />
      </Box>
    </CardContent>
  </Card>
)

const Dashboard = ({ onAction }) => {
  const [stats, setStats] = useState([
    { name: 'Total Issues', value: '0', icon: FileCopyIcon, color: '#1976d2', bg: 'rgba(25,118,210,0.08)' },
    { name: 'Tests Created', value: '0', icon: CheckCircleIcon, color: '#2e7d32', bg: 'rgba(46,125,50,0.08)' },
    { name: 'Tests Running', value: '0', icon: PlayCircleIcon, color: '#0288d1', bg: 'rgba(2,136,209,0.08)' },
    { name: 'Failed Tests', value: '0', icon: ErrorOutlineIcon, color: '#d32f2f', bg: 'rgba(211,47,47,0.08)' },
  ])
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  const API_URL = import.meta.env.VITE_API_URL

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      try {
        const res = await axios.get(`${API_URL}/api/dashboard/stats`)
        const data = res.data
        
        setStats([
          { name: 'Total Issues', value: String(data.totalIssues), icon: FileCopyIcon, color: '#1976d2', bg: 'rgba(25,118,210,0.08)' },
          { name: 'Tests Created', value: String(data.testsCreated), icon: CheckCircleIcon, color: '#2e7d32', bg: 'rgba(46,125,50,0.08)' },
          { name: 'Tests Running', value: String(data.testsRunning), icon: PlayCircleIcon, color: '#0288d1', bg: 'rgba(2,136,209,0.08)' },
          { name: 'Failed Tests', value: String(data.testsFailed), icon: ErrorOutlineIcon, color: '#d32f2f', bg: 'rgba(211,47,47,0.08)' },
        ])
        
        setRecentActivity(data.recentActivity || [])
      } catch (err) {
        console.error('Error fetching dashboard stats:', err)
      } finally {
        setLoading(false)
      }
    }
    
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Dashboard</Typography>
        <Typography color="text.secondary">Overview of your GitHub issues and test suite</Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {stats.map((s) => (
          <Grid item xs={12} sm={6} md={3} key={s.name}>
            <StatCard stat={s} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6">Recent Activity</Typography>
              <Box sx={{ mt: 2 }}>
                {recentActivity.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No recent activity</Typography>
                ) : (
                  recentActivity.map((activity, i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', borderBottom: '1px solid rgba(0,0,0,0.06)', py: 1, '&:last-child': { borderBottom: 0 } }}>
                      {activity.type === 'test_created' && <CheckCircleIcon sx={{ color: '#2e7d32', mt: 0.5 }} />}
                      {activity.type === 'test_passed' && <CheckCircleIcon sx={{ color: '#2e7d32', mt: 0.5 }} />}
                      {activity.type === 'test_failed' && <ErrorOutlineIcon sx={{ color: '#d32f2f', mt: 0.5 }} />}
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body1">{activity.message}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(activity.timestamp).toLocaleString()}
                        </Typography>
                      </Box>
                    </Box>
                  ))
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6">Quick Actions</Typography>
              <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="outlined" onClick={() => onAction?.('fetchTestCases')}>Import GitHub Issues</Button>
                <Button variant="outlined" onClick={() => onAction?.('createManualTest')}>Create Manual Test</Button>
                <Button variant="outlined" onClick={() => onAction?.('runAllTests')}>Run All Tests</Button>
                <Button variant="contained" onClick={() => onAction?.('showTickets')}>Open Tickets</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Dashboard
