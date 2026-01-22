import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  ArrowLeft,
  Search,
  Filter,
  AlertCircle,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  Trash2,
  Flag,
  User,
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
import { mockWorkspaces, mockBoards, mockIssues } from "@/data/mockData";

const IssuesList = () => {
  const { workspaceId, boardId } = useParams();
  const navigate = useNavigate();

  const [issues, setIssues] = useState(mockIssues);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddIssueOpen, setIsAddIssueOpen] = useState(false);
  const [newIssue, setNewIssue] = useState({
    title: "",
    description: "",
    priority: "medium",
  });

  const board = mockBoards.find((b) => b.id === boardId);
  const workspace = mockWorkspaces.find((ws) => ws.id === workspaceId);

  const filteredIssues = issues.filter((issue) => {
    const matchesStatus = statusFilter === "all" || issue.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || issue.priority === priorityFilter;
    const matchesSearch =
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesPriority && matchesSearch;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case "closed":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-600" />;
      case "open":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      open: "secondary",
      closed: "default",
      in_progress: "default",
    };
    const labels = {
      open: "Open",
      closed: "Closed",
      in_progress: "In Progress",
    };
    return (
      <Badge variant={variants[status]} className="capitalize">
        {labels[status]}
      </Badge>
    );
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      low: "secondary",
      medium: "secondary",
      high: "default",
      critical: "destructive",
    };
    return (
      <Badge variant={variants[priority]} className="capitalize gap-1">
        <Flag className="h-3 w-3" />
        {priority}
      </Badge>
    );
  };

  const handleAddIssue = () => {
    if (!newIssue.title.trim()) return;

    const issue = {
      id: `issue-${Date.now()}`,
      number: issues.length + 1,
      title: newIssue.title,
      description: newIssue.description,
      status: "open",
      priority: newIssue.priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      labels: [],
    };

    setIssues([...issues, issue]);
    setNewIssue({ title: "", description: "", priority: "medium" });
    setIsAddIssueOpen(false);
  };

  const handleDeleteIssue = (issueId) => {
    setIssues(issues.filter((i) => i.id !== issueId));
  };

  const counts = {
    all: issues.length,
    open: issues.filter((i) => i.status === "open").length,
    closed: issues.filter((i) => i.status === "closed").length,
    in_progress: issues.filter((i) => i.status === "in_progress").length,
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
              onClick={() => navigate(`/workspace/${workspaceId}`)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              {board ? (
                <>
                  <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    {board.name}
                  </h1>
                  <p className="mt-1 text-muted-foreground">
                    {board.repositories.length} repositories • {issues.length} issues
                  </p>
                </>
              ) : (
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Issues</h1>
              )}
            </div>
          </div>
          <Button
            className="gap-2"
            onClick={() => setIsAddIssueOpen(true)}
          >
            <Plus className="h-4 w-4" />
            New Issue
          </Button>
        </div>

        {/* Filters */}
        <div className="mb-6 space-y-4 rounded-lg border bg-card p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v)}
            >
              <TabsList>
                <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
                <TabsTrigger value="open">Open ({counts.open})</TabsTrigger>
                <TabsTrigger value="in_progress">In Progress ({counts.in_progress})</TabsTrigger>
                <TabsTrigger value="closed">Closed ({counts.closed})</TabsTrigger>
              </TabsList>
            </Tabs>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Filter className="h-4 w-4" />
                  Priority: {priorityFilter === "all" ? "All" : priorityFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setPriorityFilter("all")}>
                  All
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("low")}>
                  Low
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("medium")}>
                  Medium
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("high")}>
                  High
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("critical")}>
                  Critical
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search issues..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Issues Table */}
        {filteredIssues.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="rounded-full bg-muted p-3">
                <AlertCircle className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-semibold">No issues found</h3>
              <p className="mt-1 text-center text-sm text-muted-foreground">
                {issues.length === 0
                  ? "Create your first issue to get started"
                  : "Try adjusting your filters or search query"}
              </p>
              {issues.length === 0 && (
                <Button
                  className="mt-4 gap-2"
                  onClick={() => setIsAddIssueOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Create Issue
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40%]">Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Scenarios</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIssues.map((issue) => (
                  <TableRow key={issue.id} className="hover:bg-muted/50">
                    <TableCell>
                      <button
                        onClick={() => navigate(`/workspace/${workspaceId}/board/${boardId}/issue/${issue.id}`)}
                        className="font-medium text-primary hover:underline text-left"
                      >
                        {issue.title}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(issue.status)}
                        {getStatusBadge(issue.status)}
                      </div>
                    </TableCell>
                    <TableCell>{getPriorityBadge(issue.priority)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{issue.scenarios?.length || 0}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(issue.updatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => navigate(`/workspace/${workspaceId}/board/${boardId}/issue/${issue.id}`)}
                          >
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteIssue(issue.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      {/* Add Issue Dialog */}
      <Dialog open={isAddIssueOpen} onOpenChange={setIsAddIssueOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Issue</DialogTitle>
            <DialogDescription>
              Add a new issue to this board
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="issue-title">Title</Label>
              <Input
                id="issue-title"
                placeholder="Issue title"
                value={newIssue.title}
                onChange={(e) =>
                  setNewIssue({ ...newIssue, title: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="issue-description">Description</Label>
              <Input
                id="issue-description"
                placeholder="Issue description"
                value={newIssue.description}
                onChange={(e) =>
                  setNewIssue({ ...newIssue, description: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="issue-priority">Priority</Label>
              <select
                id="issue-priority"
                value={newIssue.priority}
                onChange={(e) =>
                  setNewIssue({
                    ...newIssue,
                    priority: e.target.value,
                  })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsAddIssueOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddIssue}>Create Issue</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default IssuesList;
