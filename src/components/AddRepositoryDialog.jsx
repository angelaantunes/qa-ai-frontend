import { useState, useEffect } from "react";
import { Search, Github, ChevronDown, Lock, ExternalLink, Loader2, AlertCircle } from "lucide-react";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

// Provider icons as simple components
const JiraIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
    <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.004-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.758a1.001 1.001 0 0 0-1.001-1.001zM23.013 0H11.455a5.215 5.215 0 0 0 5.215 5.215h2.129v2.057A5.215 5.215 0 0 0 24 12.483V1.005A1.005 1.005 0 0 0 23.013 0z" />
  </svg>
);

const AzureDevOpsIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
    <path d="M0 8.877L2.247 5.91l8.405-3.416V.022l7.37 5.393L2.966 8.338v8.225L0 15.707zm24-4.45v14.651l-5.753 4.9-9.303-3.057v3.056l-5.978-7.416 15.057 1.798V5.415z" />
  </svg>
);

const GitLabIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#E24329">
    <path d="m23.6 9.593-.033-.086L20.3.98a.851.851 0 0 0-.336-.405.873.873 0 0 0-.994.053.873.873 0 0 0-.29.44l-2.206 6.748H7.527L5.32 1.067a.859.859 0 0 0-.29-.44.873.873 0 0 0-.994-.052.857.857 0 0 0-.337.404L.433 9.502l-.032.086a6.066 6.066 0 0 0 2.012 7.01l.01.008.028.02 4.984 3.73 2.466 1.866 1.502 1.135a1.014 1.014 0 0 0 1.226 0l1.502-1.135 2.466-1.866 5.012-3.75.013-.01a6.072 6.072 0 0 0 2.009-7.003" />
  </svg>
);

const BitbucketIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#2684FF">
    <path d="M.778 1.211a.768.768 0 0 0-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 0 0 .77-.646l3.27-20.03a.768.768 0 0 0-.768-.891zM14.52 15.53H9.522L8.17 8.466h7.561z" />
  </svg>
);

// Mock provider configurations
const mockProviders = [
  { id: "github", name: "GitHub", icon: <Github className="h-4 w-4" />, connected: true, accountName: "mycompany", repoCount: 12 },
  { id: "jira", name: "Jira", icon: <JiraIcon />, connected: true, accountName: "mycompany.atlassian.net", repoCount: 5 },
  { id: "azure", name: "Azure DevOps", icon: <AzureDevOpsIcon />, connected: false },
  { id: "gitlab", name: "GitLab", icon: <GitLabIcon />, connected: false },
  { id: "bitbucket", name: "Bitbucket", icon: <BitbucketIcon />, connected: false },
];

const API_URL = import.meta.env.VITE_API_URL || "https://devqa-ai-backend-1.onrender.com";

const AddRepositoryDialog = ({ open, onOpenChange, onAddRepository }) => {
  const [activeTab, setActiveTab] = useState("provider");
  const [selectedProvider, setSelectedProvider] = useState("github");
  const [searchQuery, setSearchQuery] = useState("");
  const [publicRepoUrl, setPublicRepoUrl] = useState("");
  const [repositories, setRepositories] = useState([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const [reposError, setReposError] = useState(null);

  const connectedProviders = mockProviders.filter((p) => p.connected);
  const unconnectedProviders = mockProviders.filter((p) => !p.connected);

  // Fetch repositories from API
  useEffect(() => {
    const fetchRepositories = async () => {
      if (!open) return;
      
      setIsLoadingRepos(true);
      setReposError(null);
      
      try {
        if (selectedProvider === "github") {
          const response = await axios.get(`${API_URL}/api/github/repos`, {
            withCredentials: true
          });
          // Transform API response to match expected format
          // API returns: { id, name, private, html_url }
          // Example url: https://github.com/yourname/my-repo
          const repos = response.data.map(repo => {
            // Extract owner from html_url (e.g., "yourname" from https://github.com/yourname/my-repo)
            const urlParts = repo.html_url.split('/');
            const owner = urlParts[3] || 'unknown';
            
            return {
              owner: owner,
              name: repo.name,
              isPrivate: repo.private || false,
              updatedAt: 'now',
              html_url: repo.html_url,
            };
          });
          setRepositories(repos);
        } else if (selectedProvider === "jira") {
          const response = await axios.get(`${API_URL}/api/jira/projects`, {
            withCredentials: true
          });
          // Transform Jira projects to match expected format
          // API returns: { id, key, name }
          const projects = response.data.map(project => ({
            owner: project.key,
            name: project.name,
            isPrivate: true, // Jira projects are typically private
            updatedAt: 'now',
            projectId: project.id,
          }));
          setRepositories(projects);
        }
      } catch (error) {
        console.error("Error fetching repositories:", error);
        setReposError(error.message || "Failed to load repositories");
        setRepositories([]);
      } finally {
        setIsLoadingRepos(false);
      }
    };

    fetchRepositories();
  }, [selectedProvider, open]);

  const filteredRepos = repositories.filter(
    (repo) =>
      repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      repo.owner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectRepo = (repo) => {
    let url;
    
    if (selectedProvider === "github") {
      url = repo.html_url;
    } else if (selectedProvider === "jira") {
      // For Jira, use a placeholder URL format
      url = `jira://project/${repo.owner}`;
    } else {
      url = `https://${selectedProvider}.com/${repo.owner}/${repo.name}`;
    }
    
    const newRepo = {
      id: `repo-${Date.now()}`,
      name: repo.name,
      url: url,
      status: "syncing",
      lastUpdated: "now",
      issueCount: 0,
      provider: selectedProvider,
    };
    onAddRepository(newRepo);
    onOpenChange(false);
    setSearchQuery("");
  };

  const handleAddPublicRepo = () => {
    if (!publicRepoUrl.trim()) return;
    const repoName = publicRepoUrl.split("/").pop() || "repository";
    const newRepo = {
      id: `repo-${Date.now()}`,
      name: repoName,
      url: publicRepoUrl,
      status: "syncing",
      lastUpdated: "now",
      issueCount: 0,
      provider: "github",
    };
    onAddRepository(newRepo);
    onOpenChange(false);
    setPublicRepoUrl("");
  };

  const handleConnectProvider = (provider) => {
    // In real implementation, this would trigger OAuth flow
    console.log(`Connecting to ${provider}...`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Repository</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="provider">Git Provider</TabsTrigger>
            <TabsTrigger value="public">Public Repository</TabsTrigger>
          </TabsList>

          <TabsContent value="provider" className="mt-4 space-y-4">
            {/* Search and Credentials */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search repositories..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2 min-w-[160px]">
                    <div className="flex items-center gap-1.5">
                      {connectedProviders.map((p) => (
                        <span key={p.id}>{p.icon}</span>
                      ))}
                    </div>
                    <span className="text-muted-foreground">
                      Credentials ({connectedProviders.length})
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Connected Credentials
                  </div>
                  {connectedProviders.map((provider) => (
                    <DropdownMenuItem
                      key={provider.id}
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setSelectedProvider(provider.id)}
                    >
                      <div className="flex items-center gap-2">
                        {provider.icon}
                        <span>{provider.accountName}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {provider.repoCount} repos
                      </span>
                    </DropdownMenuItem>
                  ))}
                  {unconnectedProviders.length > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      {unconnectedProviders.map((provider) => (
                        <DropdownMenuItem
                          key={provider.id}
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() => handleConnectProvider(provider.id)}
                        >
                          {provider.icon}
                          <span>Connect {provider.name}</span>
                        </DropdownMenuItem>
                      ))}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Provider Tabs */}
            <div className="flex gap-2 border-b">
              {connectedProviders.map((provider) => (
                <button
                  key={provider.id}
                  onClick={() => setSelectedProvider(provider.id)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    selectedProvider === provider.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {provider.icon}
                  {provider.name}
                </button>
              ))}
            </div>

            {/* Repository List */}
            <div className="border rounded-lg max-h-[300px] overflow-y-auto">
              {isLoadingRepos ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Loader2 className="h-8 w-8 text-primary mb-2 animate-spin" />
                  <p className="text-sm text-muted-foreground">Loading repositories...</p>
                </div>
              ) : reposError ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <AlertCircle className="h-8 w-8 text-destructive mb-2" />
                  <p className="text-sm text-destructive font-medium">Failed to load repositories</p>
                  <p className="text-xs text-muted-foreground mt-1">{reposError}</p>
                </div>
              ) : filteredRepos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Search className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {searchQuery ? "No repositories match your search" : "No repositories found"}
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredRepos.map((repo, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => handleSelectRepo(repo)}
                    >
                      <div className="flex items-center gap-3">
                        {mockProviders.find((p) => p.id === selectedProvider)?.icon}
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">{repo.owner}</span>
                          <span className="text-muted-foreground">/</span>
                          {repo.isPrivate && <Lock className="h-3 w-3 text-muted-foreground" />}
                          <span className="font-medium">{repo.name}</span>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{repo.updatedAt}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Connect More Providers */}
            {unconnectedProviders.length > 0 && (
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-3">Connect more providers</p>
                <div className="flex flex-wrap gap-2">
                  {unconnectedProviders.map((provider) => (
                    <Button
                      key={provider.id}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleConnectProvider(provider.id)}
                    >
                      {provider.icon}
                      {provider.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="public" className="mt-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter the URL of a public Git repository to import issues.
            </p>
            <div className="space-y-2">
              <Input
                placeholder="https://github.com/owner/repository"
                value={publicRepoUrl}
                onChange={(e) => setPublicRepoUrl(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddPublicRepo} disabled={!publicRepoUrl.trim()}>
                Add Repository
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default AddRepositoryDialog;
