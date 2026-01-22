import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  ChevronDown,
  GitBranch,
  LayoutGrid,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { mockWorkspaces } from "@/data/mockData";
import AddRepositoryDialog from "./AddRepositoryDialog";

const WorkspaceDashboard = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  
  const [workspace, setWorkspace] = useState(() => 
    mockWorkspaces.find((ws) => ws.id === workspaceId) || mockWorkspaces[0]
  );
  
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddRepoOpen, setIsAddRepoOpen] = useState(false);
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState("");
  const [selectedReposForBoard, setSelectedReposForBoard] = useState([]);

  const filteredRepos = workspace.ungroupedRepos.filter((repo) => {
    const matchesFilter = filter === "all" || repo.status === filter;
    const matchesSearch = repo.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "syncing":
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: "default",
      syncing: "secondary",
      error: "destructive",
    };
    return (
      <Badge variant={variants[status]} className="capitalize">
        {status}
      </Badge>
    );
  };

  const handleAddRepo = (newRepo) => {
    setWorkspace({
      ...workspace,
      ungroupedRepos: [...workspace.ungroupedRepos, newRepo],
    });
  };

  const handleCreateBoard = () => {
    if (!newBoardName.trim() || selectedReposForBoard.length === 0) return;

    const selectedRepos = workspace.ungroupedRepos.filter((r) =>
      selectedReposForBoard.includes(r.id)
    );

    const newBoard = {
      id: `board-${Date.now()}`,
      name: newBoardName,
      repositories: selectedRepos,
      createdAt: new Date().toISOString(),
    };

    setWorkspace({
      ...workspace,
      boards: [...workspace.boards, newBoard],
      ungroupedRepos: workspace.ungroupedRepos.filter(
        (r) => !selectedReposForBoard.includes(r.id)
      ),
    });
    setNewBoardName("");
    setSelectedReposForBoard([]);
    setIsCreateBoardOpen(false);
  };

  const handleDeleteBoard = (boardId) => {
    const boardToDelete = workspace.boards.find((b) => b.id === boardId);
    if (boardToDelete) {
      setWorkspace({
        ...workspace,
        boards: workspace.boards.filter((b) => b.id !== boardId),
        ungroupedRepos: [...workspace.ungroupedRepos, ...boardToDelete.repositories],
      });
    }
  };

  const counts = {
    all: workspace.ungroupedRepos.length,
    active: workspace.ungroupedRepos.filter((r) => r.status === "active").length,
    syncing: workspace.ungroupedRepos.filter((r) => r.status === "syncing").length,
    error: workspace.ungroupedRepos.filter((r) => r.status === "error").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl p-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                {workspace.name}
              </h1>
              {workspace.description && (
                <p className="mt-1 text-muted-foreground">{workspace.description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <Plus className="h-4 w-4" />
              Invite team
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  New
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsAddRepoOpen(true)}>
                  <GitBranch className="mr-2 h-4 w-4" />
                  Add Repository
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsCreateBoardOpen(true)}>
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  Create Board
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Grouped Boards Section */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold text-foreground">Boards</h2>
          {workspace.boards.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="rounded-full bg-primary/10 p-3">
                  <LayoutGrid className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 font-semibold">Get organized with Boards</h3>
                <p className="mt-1 text-center text-sm text-muted-foreground">
                  Group your repositories together to organize and manage issues
                </p>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => setIsCreateBoardOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Create your first board
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workspace.boards.map((board) => (
                <Card
                  key={board.id}
                  className="group cursor-pointer transition-colors hover:border-primary"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-primary/10 p-2">
                          <LayoutGrid className="h-5 w-5 text-primary" />
                        </div>
                        <CardTitle className="text-base">{board.name}</CardTitle>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteBoard(board.id);
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent
                    onClick={() => navigate(`/workspace/${workspaceId}/board/${board.id}`)}
                  >
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <GitBranch className="h-4 w-4" />
                      <span>{board.repositories.length} repositories</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {board.repositories.slice(0, 3).map((repo) => (
                        <Badge key={repo.id} variant="secondary" className="text-xs">
                          {repo.name}
                        </Badge>
                      ))}
                      {board.repositories.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{board.repositories.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Ungrouped Repositories Section */}
        <section>
          <h2 className="mb-4 text-xl font-semibold text-foreground">
            Ungrouped Repositories
          </h2>
          
          {/* Filters */}
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs value={filter} onValueChange={(v) => setFilter(v)}>
              <TabsList>
                <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
                <TabsTrigger value="active">Active ({counts.active})</TabsTrigger>
                <TabsTrigger value="syncing">Syncing ({counts.syncing})</TabsTrigger>
                <TabsTrigger value="error">Error ({counts.error})</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search repositories"
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          {filteredRepos.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="rounded-full bg-muted p-3">
                  <GitBranch className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="mt-4 font-semibold">No repositories</h3>
                <p className="mt-1 text-center text-sm text-muted-foreground">
                  Add a GitHub repository to start tracking issues
                </p>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => setIsAddRepoOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Add Repository
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Repository</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Issues</TableHead>
                    <TableHead>Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRepos.map((repo) => (
                    <TableRow
                      key={repo.id}
                      className="cursor-pointer"
                      onClick={() => navigate(`/workspace/${workspaceId}/repo/${repo.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <GitBranch className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-foreground hover:text-primary">
                            {repo.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(repo.status)}
                          <span className="capitalize">{repo.status}</span>
                        </div>
                      </TableCell>
                      <TableCell>{repo.issueCount}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {repo.lastUpdated}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </section>
      </div>

      {/* Add Repository Dialog */}
      <AddRepositoryDialog
        open={isAddRepoOpen}
        onOpenChange={setIsAddRepoOpen}
        onAddRepository={handleAddRepo}
      />

      {/* Create Board Dialog */}
      <Dialog open={isCreateBoardOpen} onOpenChange={setIsCreateBoardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Board</DialogTitle>
            <DialogDescription>
              Group repositories together to organize your issues.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="board-name">Board Name</Label>
              <Input
                id="board-name"
                placeholder="My Board"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Select Repositories</Label>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border p-3">
                {workspace.ungroupedRepos.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No ungrouped repositories available. Add repositories first.
                  </p>
                ) : (
                  workspace.ungroupedRepos.map((repo) => (
                    <label
                      key={repo.id}
                      className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-accent"
                    >
                      <input
                        type="checkbox"
                        checked={selectedReposForBoard.includes(repo.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedReposForBoard([...selectedReposForBoard, repo.id]);
                          } else {
                            setSelectedReposForBoard(
                              selectedReposForBoard.filter((id) => id !== repo.id)
                            );
                          }
                        }}
                        className="h-4 w-4 rounded border-border"
                      />
                      <span className="text-sm">{repo.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsCreateBoardOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateBoard}
              disabled={!newBoardName.trim() || selectedReposForBoard.length === 0}
            >
              Create Board
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorkspaceDashboard;
