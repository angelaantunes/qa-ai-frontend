import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FolderOpen, MoreHorizontal, Settings, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mockWorkspaces } from "@/data/mockData";

const Workspaces = () => {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState(mockWorkspaces);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newWorkspace, setNewWorkspace] = useState({ name: "", description: "" });

  const handleCreateWorkspace = () => {
    if (!newWorkspace.name.trim()) return;

    const workspace = {
      id: `ws-${Date.now()}`,
      name: newWorkspace.name,
      description: newWorkspace.description,
      boards: [],
      ungroupedRepos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setWorkspaces([...workspaces, workspace]);
    setNewWorkspace({ name: "", description: "" });
    setIsDialogOpen(false);
  };

  const handleDeleteWorkspace = (id) => {
    setWorkspaces(workspaces.filter((ws) => ws.id !== id));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Workspaces</h1>
            <p className="mt-2 text-muted-foreground">
              Organize your repositories and test boards
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Workspace
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Workspace</DialogTitle>
                <DialogDescription>
                  Add a new workspace to organize your repositories and boards.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="My Workspace"
                    value={newWorkspace.name}
                    onChange={(e) =>
                      setNewWorkspace({ ...newWorkspace, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="What is this workspace for?"
                    value={newWorkspace.description}
                    onChange={(e) =>
                      setNewWorkspace({ ...newWorkspace, description: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateWorkspace}>Create</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {workspaces.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="rounded-full bg-primary/10 p-4">
                <FolderOpen className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">No workspaces yet</h3>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                Create your first workspace to start organizing your repositories and test boards.
              </p>
              <Button className="mt-6 gap-2" onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Workspace
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Create new workspace card */}
            <Card
              className="cursor-pointer border-dashed transition-colors hover:border-primary hover:bg-accent/50"
              onClick={() => setIsDialogOpen(true)}
            >
              <CardContent className="flex h-full min-h-[180px] flex-col items-center justify-center">
                <div className="rounded-full bg-primary/10 p-3">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <p className="mt-3 font-medium text-foreground">New Workspace</p>
              </CardContent>
            </Card>

            {/* Existing workspaces */}
            {workspaces.map((workspace) => (
              <Card
                key={workspace.id}
                className="group cursor-pointer transition-colors hover:border-primary"
                onClick={() => navigate(`/workspace/${workspace.id}`)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <FolderOpen className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{workspace.name}</CardTitle>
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
                        <DropdownMenuItem>
                          <Settings className="mr-2 h-4 w-4" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteWorkspace(workspace.id);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {workspace.description && (
                    <CardDescription className="mb-4 line-clamp-2">
                      {workspace.description}
                    </CardDescription>
                  )}
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>{workspace.boards.length} boards</span>
                    <span>{workspace.ungroupedRepos.length} repos</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Workspaces;
