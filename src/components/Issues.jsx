import { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Chip,
  Box,
  InputAdornment,
  Stack,
  Link as MuiLink
} from "@mui/material";
import { Search, Add, OpenInNew } from "@mui/icons-material";
import { Link } from "react-router-dom";
import axios from "axios";

const Issues = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/api/test-cases`);
      const normalized = Array.isArray(res.data)
        ? res.data
        : (Array.isArray(res.data?.items)
            ? res.data.items
            : (Array.isArray(res.data?.testCases)
                ? res.data.testCases
                : (Array.isArray(res.data?.data) ? res.data.data : [])));
      setIssues(normalized);
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.response?.data?.error || err.message;
      setError(detail);
      console.error("Error fetching issues:", err);
    }
    setLoading(false);
  };

  const getStatusColor = (labels) => {
    // Derive status from labels or default to open
    if (!labels || labels.length === 0) return "default";
    if (labels.includes("in-progress") || labels.includes("wip")) return "warning";
    if (labels.includes("closed") || labels.includes("done")) return "success";
    return "info";
  };

  const filteredIssues = issues.filter((issue) =>
    issue.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    issue.number?.toString().includes(searchTerm) ||
    issue.body?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: "bold", color: "text.primary" }}>
            Issues
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
            Manage and create tests for GitHub issues
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={fetchIssues}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh from GitHub"}
        </Button>
      </Box>

      <TextField
        fullWidth
        placeholder="Search issues..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
        }}
      />

      {error && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: "error.light" }}>
          <Typography color="error.dark">Error: {error}</Typography>
        </Paper>
      )}

      {!loading && filteredIssues.length === 0 && !error && (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">
            {searchTerm ? "No issues found matching your search." : "No issues loaded yet. Click 'Refresh from GitHub' to load issues."}
          </Typography>
        </Paper>
      )}

      <Stack spacing={2}>
        {filteredIssues.map((issue) => (
          <Card
            key={issue.id || issue.number}
            sx={{
              transition: "box-shadow 0.2s",
              "&:hover": { boxShadow: 4 },
            }}
          >
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Chip
                      label="open"
                      size="small"
                      color={getStatusColor(issue.labels)}
                    />
                    <Typography variant="body2" color="text.secondary">
                      #{issue.number}
                    </Typography>
                  </Stack>

                  <Typography
                    variant="h6"
                    component={Link}
                    to={`/issues/${issue.number}`}
                    sx={{
                      textDecoration: "none",
                      color: "text.primary",
                      "&:hover": { color: "primary.main" },
                      transition: "color 0.2s",
                      display: "block",
                      mb: 1,
                    }}
                  >
                    {issue.title}
                  </Typography>

                  {issue.body && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 2,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                      }}
                    >
                      {issue.body}
                    </Typography>
                  )}

                  {issue.labels && Array.isArray(issue.labels) && issue.labels.length > 0 && (
                    <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: "wrap", gap: 0.5 }}>
                      {issue.labels.map((label, idx) => (
                        <Chip
                          key={idx}
                          label={label}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Stack>
                  )}

                  <Typography variant="caption" color="text.secondary">
                    {issue.scenarios?.length || 0} scenarios · {issue.generatedTests?.length || 0} tests
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} sx={{ alignSelf: "flex-start" }}>
                  <Button
                    variant="outlined"
                    size="small"
                    component={MuiLink}
                    href={issue.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ minWidth: "auto", p: 1 }}
                  >
                    <OpenInNew fontSize="small" />
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    component={Link}
                    to={`/issues/${issue.number}`}
                  >
                    View Details
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
};

export default Issues;
