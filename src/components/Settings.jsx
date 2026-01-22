import { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Button,
  TextField,
  Typography,
  Stack,
  Divider,
  FormControlLabel,
  RadioGroup,
  Radio,
  Alert,
  CircularProgress,
} from "@mui/material";
import { GitHub, Language, CheckCircle, Error as ErrorIcon } from "@mui/icons-material";
import { useToast } from "@/hooks/useToast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Settings = () => {
  const { toast } = useToast();
  const [issueSource, setIssueSource] = useState("github");
  
  // GitHub settings
  const [githubToken, setGithubToken] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const [githubOwner, setGithubOwner] = useState("");
  
  // GitHub connection state
  const [credentialId, setCredentialId] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Jira settings
  const [jiraBaseUrl, setJiraBaseUrl] = useState("");
  const [jiraEmail, setJiraEmail] = useState("");
  const [jiraToken, setJiraToken] = useState("");
  const [jiraProject, setJiraProject] = useState("");

  // Jira connection state
  const [jiraCredentialId, setJiraCredentialId] = useState("");
  const [isJiraConnected, setIsJiraConnected] = useState(false);
  const [isJiraLoading, setIsJiraLoading] = useState(false);

  // Load stored credentials from localStorage on component mount
  useEffect(() => {
    const storedCredentials = localStorage.getItem("githubCredentials");
    if (storedCredentials) {
      const { token, owner, repo, credentialId } = JSON.parse(storedCredentials);
      setGithubToken(token);
      setGithubOwner(owner);
      setGithubRepo(repo);
      setCredentialId(credentialId);
      setIsConnected(true);
    }

    const storedJiraCredentials = localStorage.getItem("jiraCredentials");
    if (storedJiraCredentials) {
      const { apiToken, email, baseUrl, credentialId } = JSON.parse(storedJiraCredentials);
      setJiraToken(apiToken);
      setJiraEmail(email);
      setJiraBaseUrl(baseUrl);
      setJiraCredentialId(credentialId);
      setIsJiraConnected(true);
    }
  }, []);

  const handleConnectGitHub = async () => {
    if (!githubToken || !githubOwner || !githubRepo) {
      toast({
        title: "Error",
        description: "Please fill in all GitHub fields (Token, Owner, Repository)",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/credentials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          "github.token": githubToken,
          "github.owner": githubOwner,
          "github.repo": githubRepo,
        }),
      });

      if (!response.ok) {
        throw new Error(`Connection failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Store credentials and credentialId
      localStorage.setItem(
        "githubCredentials",
        JSON.stringify({
          token: githubToken,
          owner: githubOwner,
          repo: githubRepo,
          credentialId: data.credentialId,
        })
      );

      setCredentialId(data.credentialId);
      setIsConnected(true);

      toast({
        title: "Success",
        description: `Connected to ${githubOwner}/${githubRepo}`,
      });
    } catch (error) {
      console.error("GitHub connection error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to connect to GitHub",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectJira = async () => {
    if (!jiraToken || !jiraEmail || !jiraBaseUrl) {
      toast({
        title: "Error",
        description: "Preencha API Token, Email e Base URL do Jira",
        variant: "destructive",
      });
      return;
    }

    setIsJiraLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/credentials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          "jira.apiToken": jiraToken,
          "jira.email": jiraEmail,
          "jira.baseUrl": jiraBaseUrl,
        }),
      });

      if (!response.ok) {
        throw new Error(`Connection failed: ${response.statusText}`);
      }

      const data = await response.json();

      localStorage.setItem(
        "jiraCredentials",
        JSON.stringify({
          apiToken: jiraToken,
          email: jiraEmail,
          baseUrl: jiraBaseUrl,
          credentialId: data.credentialId,
        })
      );

      setJiraCredentialId(data.credentialId);
      setIsJiraConnected(true);

      toast({
        title: "Success",
        description: `Connected to Jira at ${jiraBaseUrl}`,
      });
    } catch (error) {
      console.error("Jira connection error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to connect to Jira",
        variant: "destructive",
      });
    } finally {
      setIsJiraLoading(false);
    }
  };

  const handleDisconnect = () => {
    setGithubToken("");
    setGithubOwner("");
    setGithubRepo("");
    setCredentialId("");
    setIsConnected(false);
    localStorage.removeItem("githubCredentials");
    toast({
      title: "Success",
      description: "Disconnected from GitHub",
    });
  };

  const handleDisconnectJira = () => {
    setJiraToken("");
    setJiraEmail("");
    setJiraBaseUrl("");
    setJiraCredentialId("");
    setIsJiraConnected(false);
    localStorage.removeItem("jiraCredentials");
    toast({
      title: "Success",
      description: "Disconnected from Jira",
    });
  };

  const handleSaveIntegration = () => {
    if (issueSource === "github") {
      // GitHub is now handled by handleConnectGitHub
      return;
    } else {
      if (!jiraUrl || !jiraEmail || !jiraToken || !jiraProject) {
        toast({
          title: "Error",
          description: "Please fill in all Jira fields",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Success",
        description: "Jira settings saved successfully",
      });
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
          Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure your issue source integration and preferences
        </Typography>
      </Box>

      <Stack spacing={3}>
        {/* Issue Source Selection Card */}
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  Issue Source
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Select where to import issues from
                </Typography>
              </Box>

              <RadioGroup
                value={issueSource}
                onChange={(e) => setIssueSource(e.target.value)}
              >
                <FormControlLabel
                  value="github"
                  control={<Radio />}
                  label={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <GitHub sx={{ fontSize: 18 }} />
                      <span>GitHub</span>
                    </Stack>
                  }
                />
                <FormControlLabel
                  value="jira"
                  control={<Radio />}
                  label={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Language sx={{ fontSize: 18 }} />
                      <span>Jira</span>
                    </Stack>
                  }
                />
              </RadioGroup>
            </Stack>
          </CardContent>
        </Card>

        {/* GitHub Configuration Card */}
        {issueSource === "github" && (
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <GitHub />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      GitHub Configuration
                    </Typography>
                  </Stack>
                </Box>

                <Divider />

                {/* Connection Status */}
                {isConnected && (
                  <Alert
                    icon={<CheckCircle />}
                    severity="success"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Stack spacing={0.5}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Connected to GitHub
                      </Typography>
                      <Typography variant="caption">
                        Repository: {githubOwner}/{githubRepo} • Credential ID: {credentialId}
                      </Typography>
                    </Stack>
                  </Alert>
                )}

                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    id="github-token"
                    label="Personal Access Token"
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    disabled={isConnected}
                    helperText="Required permissions: repo, read:user"
                  />

                  <TextField
                    fullWidth
                    id="github-owner"
                    label="Repository Owner"
                    placeholder="username or organization"
                    value={githubOwner}
                    onChange={(e) => setGithubOwner(e.target.value)}
                    disabled={isConnected}
                  />

                  <TextField
                    fullWidth
                    id="github-repo"
                    label="Repository Name"
                    placeholder="repository name"
                    value={githubRepo}
                    onChange={(e) => setGithubRepo(e.target.value)}
                    disabled={isConnected}
                  />

                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="contained"
                      onClick={handleConnectGitHub}
                      disabled={isLoading || isConnected}
                      sx={{
                        flex: isConnected ? 0.5 : 1,
                      }}
                    >
                      {isLoading ? (
                        <>
                          <CircularProgress size={20} sx={{ mr: 1 }} />
                          Connecting...
                        </>
                      ) : isConnected ? (
                        "Connected ✓"
                      ) : (
                        "Connect to GitHub"
                      )}
                    </Button>
                    {isConnected && (
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={handleDisconnect}
                        sx={{ flex: 0.5 }}
                      >
                        Disconnect
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Jira Configuration Card */}
        {issueSource === "jira" && (
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Language />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Jira Configuration
                    </Typography>
                  </Stack>
                </Box>

                <Divider />

                <Stack spacing={3}>
                  {isJiraConnected && (
                    <Alert
                      icon={<CheckCircle />}
                      severity="success"
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Stack spacing={0.5}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Connected to Jira
                        </Typography>
                        <Typography variant="caption">
                          Base URL: {jiraBaseUrl} • Email: {jiraEmail} • Credential ID: {jiraCredentialId}
                        </Typography>
                      </Stack>
                    </Alert>
                  )}

                  <TextField
                    fullWidth
                    id="jira-base-url"
                    label="Jira Base URL"
                    placeholder="https://yourcompany.atlassian.net"
                    value={jiraBaseUrl}
                    onChange={(e) => setJiraBaseUrl(e.target.value)}
                    disabled={isJiraConnected}
                  />

                  <TextField
                    fullWidth
                    id="jira-email"
                    label="Email"
                    type="email"
                    placeholder="your.email@company.com"
                    value={jiraEmail}
                    onChange={(e) => setJiraEmail(e.target.value)}
                    disabled={isJiraConnected}
                  />

                  <TextField
                    fullWidth
                    id="jira-token"
                    label="API Token"
                    type="password"
                    placeholder="Your Jira API token"
                    value={jiraToken}
                    onChange={(e) => setJiraToken(e.target.value)}
                    disabled={isJiraConnected}
                    helperText="Generate at: id.atlassian.com/manage-profile/security/api-tokens"
                  />

                  <TextField
                    fullWidth
                    id="jira-project"
                    label="Project Key (optional)"
                    placeholder="e.g., PROJ"
                    value={jiraProject}
                    onChange={(e) => setJiraProject(e.target.value)}
                    disabled={isJiraConnected}
                    helperText="Not sent to connect endpoint"
                  />

                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="contained"
                      onClick={handleConnectJira}
                      disabled={isJiraLoading || isJiraConnected}
                      sx={{ flex: isJiraConnected ? 0.5 : 1 }}
                    >
                      {isJiraLoading ? (
                        <>
                          <CircularProgress size={20} sx={{ mr: 1 }} />
                          Connecting...
                        </>
                      ) : isJiraConnected ? (
                        "Connected ✓"
                      ) : (
                        "Connect to Jira"
                      )}
                    </Button>
                    {isJiraConnected && (
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={handleDisconnectJira}
                        sx={{ flex: 0.5 }}
                      >
                        Disconnect
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Test Preferences Card */}
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  Test Preferences
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Configure default settings for test generation
                </Typography>
              </Box>

              <Divider />

              <Stack spacing={3}>
                <TextField
                  fullWidth
                  id="test-framework"
                  label="Default Test Framework"
                  placeholder="e.g., Jest, Playwright, Cypress"
                />

                <TextField
                  fullWidth
                  id="ai-prompt"
                  label="AI Generation Prompt Template"
                  placeholder="Custom prompt for test generation"
                  multiline
                  rows={3}
                />

                <Button variant="contained">
                  Save Preferences
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
};

export default Settings;
