import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  PlayCircle,
  Wand2,
  Plus,
  ExternalLink,
  Calendar,
  GitBranch,
  Link2,
} from "lucide-react";
import axios from "axios";
import { useToast } from "@/hooks/useToast";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import ScenarioCard from "./ScenarioCard";
import AddScenarioDialog from "./AddScenarioDialog";

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingScenarios, setGeneratingScenarios] = useState(false);
  const [generatingTestForScenario, setGeneratingTestForScenario] = useState(null);
  const [savingScenario, setSavingScenario] = useState(false);
  const [savingScenarioToRepo, setSavingScenarioToRepo] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchIssueDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchIssueDetail = async () => {
    setLoading(true);
    try {
      // Fetch all issues and find the one matching the id
      const res = await axios.get(`${API_URL}/api/test-cases`);
      const normalized = Array.isArray(res.data)
        ? res.data
        : (Array.isArray(res.data?.items)
            ? res.data.items
            : (Array.isArray(res.data?.testCases)
                ? res.data.testCases
                : (Array.isArray(res.data?.data) ? res.data.data : [])));
      
      const found = normalized.find((i) => String(i.number) === String(id));
      if (found) {
        setIssue(found);
      } else {
        console.error("Issue not found");
      }
    } catch (err) {
      console.error("Error fetching issue detail:", err);
    }
    setLoading(false);
  };

  const handleGenerateScenarios = async () => {
    if (!issue) return;
    setGeneratingScenarios(true);
    try {
      const res = await axios.post(`${API_URL}/api/scenarios/${issue.number}`);
      const scenarios = res.data?.scenarios || [];
      
      // Normalize scenarios from API response
      const normalizedScenarios = scenarios.map((scenario, idx) => ({
        id: scenario.scenarioId || scenario.id || idx + 1,
        name: scenario.title || scenario.name || `Scenario ${idx + 1}`,
        description: scenario.description || '',
        preconditions: scenario.preconditions || [],
        steps: scenario.steps || [],
        expectedResult: scenario.expectedResult || '',
        priority: scenario.priority || 'Medium',
        lastRunStatus: 'pending',
        manualTest: null,
        automatedTest: null
      }));
      
      console.log('Generated scenarios:', normalizedScenarios);
      setIssue((prev) => ({ ...prev, scenarios: normalizedScenarios }));
      toast({
        title: "Success",
        description: `✅ ${normalizedScenarios.length} scenarios generated!`,
      });
    } catch (err) {
      console.error("Error generating scenarios:", err);
      toast({
        title: "Error",
        description: "Error generating scenarios",
        variant: "destructive",
      });
    }
    setGeneratingScenarios(false);
  };



  const handleGenerateTestFromScenario = async (scenario) => {
    setGeneratingTestForScenario(scenario.id);
    try {
      const res = await axios.post(`${API_URL}/api/generate-test/${issue.number}/${scenario.id}`, { scenario });
      
      // Map the response data correctly
      const result = res.data.result || res.data;
      const manualTestContent = Array.isArray(result.manualSteps) 
        ? result.manualSteps.join('\n')
        : result.manualSteps;
      
      toast({
        title: "Success",
        description: `✅ Test generated for scenario '${scenario.name}'`,
      });
      
      // Update the specific scenario with the generated test
      const updatedScenarios = issue.scenarios.map(s => 
        s.id === scenario.id 
          ? { 
              ...s, 
              manualTest: manualTestContent, 
              automatedTest: result.playwrightCode,
              utilsCode: result.utilsCode,
              lastRunStatus: 'pending'
            }
          : s
      );
      
      setIssue((prev) => ({ 
        ...prev, 
        scenarios: updatedScenarios
      }));
    } catch (err) {
      console.error("Error generating test from scenario:", err);
      toast({
        title: "Error",
        description: "Error generating test from scenario",
        variant: "destructive",
      });
    } finally {
      setGeneratingTestForScenario(null);
    }
  };



  const handleUpdateScenario = async (updatedScenario) => {
    if (!issue) return;
    setSavingScenario(true);
    try {
      await axios.put(`${API_URL}/api/scenarios/${issue.number}/${updatedScenario.id}`, {
        scenario: updatedScenario,
      });
      
      // Update local state
      const updatedScenarios = issue.scenarios.map((s) =>
        s.id === updatedScenario.id ? updatedScenario : s
      );
      setIssue((prev) => ({ ...prev, scenarios: updatedScenarios }));
      
      toast({
        title: "Success",
        description: "✅ Scenario updated successfully!",
      });
    } catch (err) {
      console.error("Error saving scenario:", err);
      toast({
        title: "Error",
        description: "❌ Error saving scenario",
        variant: "destructive",
      });
    }
    setSavingScenario(false);
  };

  const handleSaveScenarioToRepo = async (scenario) => {
    if (!issue) return;
    setSavingScenarioToRepo(scenario.id);
    try {
      await axios.post(`${API_URL}/api/save-generated-tests/${issue.number}/${scenario.id}`, {
        scenario: scenario,
      });
      toast({
        title: "Success",
        description: `✅ Tests for '${scenario.name}' saved to repository!`,
      });
    } catch (err) {
      console.error("Error saving scenario to repo:", err);
      toast({
        title: "Error",
        description: "❌ Error saving tests to repository",
        variant: "destructive",
      });
    }
    setSavingScenarioToRepo(null);
  };

  const handleRunTest = async (scenario) => {
    if (!issue) return;
    setIssue((prev) => ({
      ...prev,
      scenarios: prev.scenarios.map((s) =>
        s.id === scenario.id ? { ...s, isRunningTest: true } : s
      ),
    }));
    try {
      const res = await axios.post(`${API_URL}/api/run-playwright-test/${issue.number}`, {
        scenario: scenario,
      });
      
      const report = res.data;
      
      setIssue((prev) => ({
        ...prev,
        scenarios: prev.scenarios.map((s) =>
          s.scenarioId === scenario.scenarioId 
            ? { 
                ...s, 
                isRunningTest: false,
                report: report,
                lastRunStatus: report.status === "passed" ? "passed" : "failed"
              } 
            : s
        ),
      }));
      
      toast({
        title: "Success",
        description: `✅ Test executed! Status: ${report.status}`,
      });
    } catch (err) {
      console.error("Error running test:", err);
      setIssue((prev) => ({
        ...prev,
        scenarios: prev.scenarios.map((s) =>
          s.id === scenario.id ? { ...s, isRunningTest: false, lastRunStatus: "failed" } : s
        ),
      }));
      toast({
        title: "Error",
        description: "❌ Error running test: " + (err.response?.data?.error || err.message),
        variant: "destructive",
      });
    }
  };

  const handleDeleteScenario = async (scenarioId) => {
    if (!issue) return;
    try {
      // Optionally delete from API if endpoint exists
      setIssue((prev) => ({
        ...prev,
        scenarios: prev.scenarios.filter((s) => s.id !== scenarioId),
      }));
      toast({
        title: "Success",
        description: "✅ Scenario deleted successfully!",
      });
    } catch (err) {
      console.error("Error deleting scenario:", err);
      toast({
        title: "Error",
        description: "❌ Error deleting scenario",
        variant: "destructive",
      });
    }
  };

  const handleAddScenario = (name, description) => {
    if (!issue) return;
    const newScenario = {
      id: Date.now().toString(),
      name,
      description,
      lastRunStatus: 'pending',
    };
    setIssue((prev) => ({
      ...prev,
      scenarios: [...(prev.scenarios || []), newScenario],
    }));
    toast({
      title: "Success",
      description: "✅ Test scenario added!",
    });
  };



  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96 p-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading issue...</p>
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="space-y-4 p-6">
        <h2 className="text-xl font-semibold text-red-600">Issue not found</h2>
        <Button onClick={() => navigate("/issues")} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Issues
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/issues">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>

      {/* Issue Info Card */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-800">
                  {issue.state || 'open'}
                </Badge>
                <span className="text-muted-foreground text-sm">
                  #{issue.number}
                </span>
              </div>
              <CardTitle className="text-2xl">{issue.title}</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {issue.created_at && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Created {new Date(issue.created_at).toLocaleDateString()}
                  </span>
                )}
                {issue.updated_at && (
                  <span className="flex items-center gap-1">
                    <GitBranch className="h-4 w-4" />
                    Updated {new Date(issue.updated_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            {issue.url && (
              <Button variant="outline" size="sm" asChild>
                <a href={issue.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  GitHub
                </a>
              </Button>
            )}
          </div>

          {/* Labels */}
          {issue.labels && Array.isArray(issue.labels) && issue.labels.length > 0 && (
            <div className="flex gap-2 mt-4 flex-wrap">
              {issue.labels.map((label, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="text-xs"
                >
                  {typeof label === 'string' ? label : label.name}
                </Badge>
              ))}
            </div>
          )}
        </CardHeader>

        {/* Issue Body */}
        {issue.body && (
          <CardContent>
            <div className="bg-secondary/30 p-4 rounded-lg">
              <pre className="whitespace-pre-wrap font-sans text-sm text-foreground max-h-64 overflow-y-auto">
                {issue.body}
              </pre>
            </div>

            {/* Related Issues */}
            {issue.relatedIssues && issue.relatedIssues.length > 0 && (
              <div className="mt-4 space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Link2 className="h-4 w-4" />
                  Related Issues
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {issue.relatedIssues.map((issueNum) => (
                    <Link key={issueNum} to={`/issues/${issueNum}`}>
                      <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                        #{issueNum}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Test Scenarios Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Test Scenarios</h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleGenerateScenarios}
              disabled={generatingScenarios}
              className="text-primary border-primary hover:bg-primary/10"
            >
              <Wand2 className="h-4 w-4 mr-2" />
              {generatingScenarios ? "Generating..." : "Generate with AI"}
            </Button>
            <Button
              onClick={() => setShowAddDialog(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Scenario
            </Button>
          </div>
        </div>

        {!issue.scenarios || issue.scenarios.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-muted p-4 mb-4">
                <Plus className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium mb-1">No test scenarios yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add your first test scenario or generate them with AI
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleGenerateScenarios}>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate with AI
                </Button>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Manually
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {issue.scenarios.map((scenario) => (
              <ScenarioCard
                key={scenario.id}
                scenario={scenario}
                onUpdate={handleUpdateScenario}
                onDelete={handleDeleteScenario}
                onGenerateTests={() => handleGenerateTestFromScenario(scenario)}
                onRunTest={handleRunTest}
                onSaveToRepo={handleSaveScenarioToRepo}
                isSaving={savingScenario}
                isGenerating={generatingTestForScenario === scenario.id}
                isSavingToRepo={savingScenarioToRepo === scenario.id}
              />
            ))}
          </div>
        )}
      </div>

      <AddScenarioDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={handleAddScenario}
      />
    </div>
  );
};

function TabPanel({ children, value, index }) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <div className="p-3">{children}</div>}
    </div>
  );
}

export default IssueDetail;
