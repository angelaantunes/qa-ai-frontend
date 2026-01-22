import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PlayCircle,
  Wand2,
  Trash2,
  ChevronDown,
  CheckCircle,
  XCircle,
  Clock,
  Edit,
  Save,
  X,
} from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

const ScenarioCard = ({
  scenario,
  onUpdate,
  onDelete,
  onGenerateTests,
  onRunTest,
  onSaveToRepo,
  isSaving = false,
  isGenerating = false,
  isSavingToRepo = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(scenario);
  const [testTab, setTestTab] = useState('manual'); // 'manual' or 'automated'

  const handleSaveEdit = () => {
    onUpdate(editData);
    setIsEditing(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'passed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-2">
                <Input
                  value={editData.name}
                  onChange={(e) =>
                    setEditData({ ...editData, name: e.target.value })
                  }
                  placeholder="Scenario name"
                  className="text-lg font-semibold"
                />
                <Textarea
                  value={editData.description}
                  onChange={(e) =>
                    setEditData({ ...editData, description: e.target.value })
                  }
                  placeholder="Description"
                  rows={2}
                />
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <CardTitle className="text-lg">{scenario.name}</CardTitle>
                  {scenario.priority && (
                    <Badge
                      className={
                        scenario.priority === 'High'
                          ? 'bg-red-100 text-red-800'
                          : scenario.priority === 'Medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }
                    >
                      {scenario.priority}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {scenario.description}
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {scenario.lastRunStatus && (
              <div className="flex items-center gap-2">
                {getStatusIcon(scenario.lastRunStatus)}
                <Badge className={getStatusColor(scenario.lastRunStatus)}>
                  {scenario.lastRunStatus}
                </Badge>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-4">
          {/* Scenario Details */}
          <div className="space-y-3 border-b pb-4">
            {isEditing ? (
              <div className="space-y-3">
                {/* Description (also editable in header) */}
                <div>
                  <h4 className="font-medium text-sm mb-1">Description</h4>
                  <Textarea
                    value={editData.description || ''}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    placeholder="Describe the scenario"
                    rows={3}
                  />
                </div>

                {/* Preconditions */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-sm">Preconditions</h4>
                    <span className="text-xs text-muted-foreground">one per line</span>
                  </div>
                  <Textarea
                    value={(editData.preconditions || []).join('\n')}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        preconditions: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="e.g. User is logged in\ne.g. Product exists"
                    rows={3}
                  />
                </div>

                {/* Steps */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-sm">Steps</h4>
                    <span className="text-xs text-muted-foreground">one per line</span>
                  </div>
                  <Textarea
                    value={(editData.steps || []).join('\n')}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        steps: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="1. Open the app\n2. Click login"
                    rows={4}
                  />
                </div>

                {/* Expected Result */}
                <div>
                  <h4 className="font-medium text-sm mb-1">Expected Result</h4>
                  <Textarea
                    value={editData.expectedResult || ''}
                    onChange={(e) => setEditData({ ...editData, expectedResult: e.target.value })}
                    placeholder="What should happen at the end"
                    rows={2}
                  />
                </div>

                {/* Priority */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Priority:</span>
                  <select
                    className="border rounded px-2 py-1 text-sm bg-background"
                    value={editData.priority || 'Medium'}
                    onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
            ) : (
              <>
                {scenario.description && (
                  <div>
                    <h4 className="font-medium text-sm mb-1">Description</h4>
                    <p className="text-sm text-muted-foreground">{scenario.description}</p>
                  </div>
                )}

                {scenario.preconditions && scenario.preconditions.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm mb-1">Preconditions</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      {scenario.preconditions.map((precond, idx) => (
                        <li key={idx} className="list-disc">{precond}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {scenario.steps && scenario.steps.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm mb-1">Steps</h4>
                    <ol className="text-sm text-muted-foreground space-y-1 ml-4">
                      {scenario.steps.map((step, idx) => (
                        <li key={idx} className="list-decimal">{step}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {scenario.expectedResult && (
                  <div>
                    <h4 className="font-medium text-sm mb-1">Expected Result</h4>
                    <p className="text-sm text-muted-foreground bg-green-50 dark:bg-green-950 p-2 rounded">
                      {scenario.expectedResult}
                    </p>
                  </div>
                )}

                {scenario.priority && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Priority:</span>
                    <Badge
                      size="sm"
                      className={
                        scenario.priority === 'High'
                          ? 'bg-red-100 text-red-800'
                          : scenario.priority === 'Medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }
                    >
                      {scenario.priority}
                    </Badge>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Manual Test Section */}
          {(scenario.manualTest || scenario.automatedTest) && (
            <div className="space-y-3">
              <div className="border-b border-border">
                <div className="flex gap-2">
                  {scenario.manualTest && (
                    <button
                      onClick={() => setTestTab('manual')}
                      className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                        testTab === 'manual'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Manual Test
                    </button>
                  )}
                  {scenario.automatedTest && (
                    <button
                      onClick={() => setTestTab('automated')}
                      className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                        testTab === 'automated'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Automated Test
                    </button>
                  )}
                </div>
              </div>

              {testTab === 'manual' && scenario.manualTest && (
                <div className="bg-secondary/30 p-3 rounded-lg max-h-64 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-mono text-xs text-foreground">
                    {scenario.manualTest}
                  </pre>
                </div>
              )}

              {testTab === 'automated' && scenario.automatedTest && (
                <div className="bg-slate-900 p-3 rounded-lg max-h-64 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-mono text-xs text-gray-200">
                    {scenario.automatedTest}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Test Report */}
          {scenario.report && (
            <div className="space-y-2 border-t pt-4">
              <h4 className="font-medium text-sm">Test Report</h4>
              <div className="bg-secondary/20 p-3 rounded-lg space-y-2">
                <div className="text-sm">
                  <span className="font-medium">Duration:</span> {scenario.report.duration}ms
                </div>
                {scenario.report.assertions && (
                  <div>
                    <span className="font-medium text-sm">Assertions:</span>
                    <ul className="mt-2 space-y-1">
                      {scenario.report.assertions.map((assertion, idx) => (
                        <li key={idx} className="text-sm flex items-center gap-2">
                          {assertion.passed ? (
                            <CheckCircle className="h-3 w-3 text-green-600" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-600" />
                          )}
                          {assertion.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {scenario.report.logs && (
                  <div>
                    <span className="font-medium text-sm">Logs:</span>
                    <div className="bg-slate-900 p-2 rounded mt-2 max-h-40 overflow-y-auto">
                      <pre className="whitespace-pre-wrap font-mono text-xs text-gray-300">
                        {scenario.report.logs.join('\n')}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            {isEditing ? (
              <>
                <Button
                  size="sm"
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                >
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsEditing(false);
                    setEditData(scenario);
                  }}
                >
                  <X className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onGenerateTests(scenario)}
                  disabled={isGenerating}
                >
                  <Wand2 className="h-4 w-4 mr-1" />
                  {(scenario.manualTest || scenario.automatedTest) ? 'Regenerate' : 'Generate'} Tests
                </Button>
                {scenario.automatedTest && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRunTest(scenario)}
                    disabled={isGenerating || scenario.isRunningTest}
                  >
                    <PlayCircle className="h-4 w-4 mr-1" />
                    {scenario.isRunningTest ? 'Running...' : 'Run Test'}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                {(scenario.manualTest || scenario.automatedTest) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSaveToRepo(scenario)}
                    disabled={isSavingToRepo}
                    className="text-primary border-primary hover:bg-primary/10"
                  >
                    <Save className="h-4 w-4 mr-1" />
                    {isSavingToRepo ? 'Saving...' : 'Save to Repo'}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete(scenario.id)}
                  className="ml-auto text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default ScenarioCard;
