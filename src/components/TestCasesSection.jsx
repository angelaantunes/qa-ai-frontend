import { Paper, Typography, Accordion, AccordionSummary, AccordionDetails, Link, Divider, Button, TextField, MenuItem } from "@mui/material"
import axios from "axios"
import { useState, useEffect } from "react"
import { ExpandMore } from "@mui/icons-material"
import Box from "@mui/material/Box"
import TextareaAutosize from "@mui/material/TextareaAutosize"
import Autocomplete from "@mui/material/Autocomplete"

function TestCasesSection({ testCases: initialTestCases }) {
  const [testCases, setTestCases] = useState(initialTestCases)
  const [editingScenarios, setEditingScenarios] = useState({})
  const [scenarioEditBuffer, setScenarioEditBuffer] = useState({})
  const [savingScenarios, setSavingScenarios] = useState({})
  const [loadingNumber, setLoadingNumber] = useState(null)
  const [loadingScenariosNumber, setLoadingScenariosNumber] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [customPrompts, setCustomPrompts] = useState({})
  const [customLoadingNumber, setCustomLoadingNumber] = useState(null)
  const [showCustomPrompt, setShowCustomPrompt] = useState({})
  const [relatedNumbers, setRelatedNumbers] = useState({})
  const [testResults, setTestResults] = useState({})

  const [saveLoadingId, setSaveLoadingId] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL

  // Keep local state in sync when parent provides new test cases
  useEffect(() => {
    setTestCases(Array.isArray(initialTestCases) ? initialTestCases : [])
  }, [initialTestCases])

  // Normalize scenarios from backend (supports objects or strings)
  const normalizeScenarioList = (scenarios) => {
    if (!Array.isArray(scenarios)) return []
    return scenarios.map((scenario, idx) => {
      if (typeof scenario === 'string') {
        return {
          id: idx + 1,
          title: scenario,
          description: scenario,
          preconditions: [],
          steps: [scenario],
          expectedResult: scenario,
          priority: 'Medium',
        }
      }
      // Ensure required fields exist
      return {
        id: scenario.id ?? idx + 1,
        title: scenario.title || `Scenario ${idx + 1}`,
        description: scenario.description || '',
        preconditions: Array.isArray(scenario.preconditions)
          ? scenario.preconditions
          : (scenario.preconditions ? [String(scenario.preconditions)] : []),
        steps: Array.isArray(scenario.steps)
          ? scenario.steps
          : (scenario.steps ? [String(scenario.steps)] : []),
        expectedResult: scenario.expectedResult || '',
        priority: scenario.priority || 'Medium',
      }
    })
  }

  const handleGenerateTest = async (number, idx) => {
    setLoadingNumber(number)
    try {
      const res = await axios.post(`${API_URL}/api/generate-test/${number}`)
      const updatedTestCases = [...testCases]
      updatedTestCases[idx] = { ...updatedTestCases[idx], ...res.data }
      setTestCases(updatedTestCases)
      alert("✅ Test generated for this ticket!")
    } catch (err) {
      alert("Error generating test for this ticket")
    }
    setLoadingNumber(null)
  }

  const handleGenerateScenarios = async (number, idx) => {
    setLoadingScenariosNumber(number)
    try {
      const res = await axios.post(`${API_URL}/api/scenarios/${number}`)
      // response: { number, title, scenarios }
      const scenarios = res.data?.scenarios || []
      // Accept the new object-based format; remain compatible with strings
      const convertedScenarios = normalizeScenarioList(scenarios)

      // Attach to local testCases
      const updated = [...testCases]
      updated[idx] = { ...updated[idx], scenarios: convertedScenarios }
      setTestCases(updated)
      alert(`✅ Scenarios generated (${convertedScenarios.length}) for ticket ${number}`)
    } catch (err) {
      console.error(err)
      alert("Error generating scenarios for this ticket")
    }
    setLoadingScenariosNumber(null)
  }

  const editKey = (number, id) => `${number}::${id}`

  const handleEditScenarioToggle = (number, sc, enable = true) => {
    const key = editKey(number, sc.id)
    if (enable) {
      // store original in buffer
      setScenarioEditBuffer((prev) => ({ ...prev, [key]: JSON.parse(JSON.stringify(sc)) }))
      setEditingScenarios((prev) => ({ ...prev, [key]: true }))
    } else {
      setEditingScenarios((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
      setScenarioEditBuffer((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleChangeScenarioField = (number, id, field, value) => {
    // Get scenario from testCases
    const updatedTestCases = [...testCases]
    const tcIdx = updatedTestCases.findIndex(t => String(t.number) === String(number))
    if (tcIdx < 0) return
    
    const scenarios = updatedTestCases[tcIdx].scenarios || []
    const scIdx = scenarios.findIndex(s => String(s.id) === String(id))
    if (scIdx < 0) return
    
    const updatedScenarios = [...scenarios]
    const sc = { ...updatedScenarios[scIdx] }
    if (field === 'steps' || field === 'preconditions') {
      // expect value as string from textarea; convert to array by newline
      sc[field] = value.split('\n').map(s => s.trim()).filter(s => s.length)
    } else {
      sc[field] = value
    }
    updatedScenarios[scIdx] = sc
    updatedTestCases[tcIdx] = { ...updatedTestCases[tcIdx], scenarios: updatedScenarios }
    setTestCases(updatedTestCases)
  }

  const handleSaveScenarioEdits = async (number, id) => {
    const key = editKey(number, id)
    try {
      setSavingScenarios((prev) => ({ ...prev, [key]: true }))
      // Get the scenario from the current testCases
      const tc = testCases.find(t => t.number === number)
      const scenarios = tc?.scenarios || []
      const sc = scenarios.find(s => String(s.id) === String(id))
      if (!sc) throw new Error('Scenario not found')
      const resp = await axios.put(`${API_URL}/api/scenarios/${number}/${id}`, { scenario: sc })
      console.log('Save scenario response:', resp.data)
      alert('✅ Scenario saved to backend')

      // only close edit mode after successful save
      setEditingScenarios((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
      setScenarioEditBuffer((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    } catch (err) {
      console.error('Error saving scenario to backend:', err)
      const serverMsg = err?.response?.data?.error || err?.response?.data || err.message
      alert(`Error saving scenario to backend: ${serverMsg}`)
      // keep editor open so user can retry/correct
    } finally {
      setSavingScenarios((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  // Step-level operations for editing list of steps
  const handleChangeStep = (number, id, stepIndex, value) => {
    const updatedTestCases = [...testCases]
    const tcIdx = updatedTestCases.findIndex(t => String(t.number) === String(number))
    if (tcIdx < 0) return
    
    const scenarios = updatedTestCases[tcIdx].scenarios || []
    const scIdx = scenarios.findIndex(s => String(s.id) === String(id))
    if (scIdx < 0) return
    
    const updatedScenarios = [...scenarios]
    const sc = { ...updatedScenarios[scIdx] }
    sc.steps = Array.isArray(sc.steps) ? [...sc.steps] : []
    sc.steps[stepIndex] = value
    updatedScenarios[scIdx] = sc
    updatedTestCases[tcIdx] = { ...updatedTestCases[tcIdx], scenarios: updatedScenarios }
    setTestCases(updatedTestCases)
  }

  const handleAddStep = (number, id) => {
    const updatedTestCases = [...testCases]
    const tcIdx = updatedTestCases.findIndex(t => String(t.number) === String(number))
    if (tcIdx < 0) return
    
    const scenarios = updatedTestCases[tcIdx].scenarios || []
    const scIdx = scenarios.findIndex(s => String(s.id) === String(id))
    if (scIdx < 0) return
    
    const updatedScenarios = [...scenarios]
    const sc = { ...updatedScenarios[scIdx] }
    sc.steps = Array.isArray(sc.steps) ? [...sc.steps, ''] : ['']
    updatedScenarios[scIdx] = sc
    updatedTestCases[tcIdx] = { ...updatedTestCases[tcIdx], scenarios: updatedScenarios }
    setTestCases(updatedTestCases)
  }

  const handleRemoveStep = (number, id, stepIndex) => {
    const updatedTestCases = [...testCases]
    const tcIdx = updatedTestCases.findIndex(t => String(t.number) === String(number))
    if (tcIdx < 0) return
    
    const scenarios = updatedTestCases[tcIdx].scenarios || []
    const scIdx = scenarios.findIndex(s => String(s.id) === String(id))
    if (scIdx < 0) return
    
    const updatedScenarios = [...scenarios]
    const sc = { ...updatedScenarios[scIdx] }
    sc.steps = Array.isArray(sc.steps) ? sc.steps.filter((_, i) => i !== stepIndex) : []
    updatedScenarios[scIdx] = sc
    updatedTestCases[tcIdx] = { ...updatedTestCases[tcIdx], scenarios: updatedScenarios }
    setTestCases(updatedTestCases)
  }

  const handleMoveStep = (number, id, from, to) => {
    const updatedTestCases = [...testCases]
    const tcIdx = updatedTestCases.findIndex(t => String(t.number) === String(number))
    if (tcIdx < 0) return
    
    const scenarios = updatedTestCases[tcIdx].scenarios || []
    const scIdx = scenarios.findIndex(s => String(s.id) === String(id))
    if (scIdx < 0) return
    
    const updatedScenarios = [...scenarios]
    const sc = { ...updatedScenarios[scIdx] }
    sc.steps = Array.isArray(sc.steps) ? [...sc.steps] : []
    if (to < 0 || to >= sc.steps.length) return
    const [item] = sc.steps.splice(from, 1)
    sc.steps.splice(to, 0, item)
    updatedScenarios[scIdx] = sc
    updatedTestCases[tcIdx] = { ...updatedTestCases[tcIdx], scenarios: updatedScenarios }
    setTestCases(updatedTestCases)
  }

  const handleCancelScenarioEdits = (number, id) => {
    const key = editKey(number, id)
    const original = scenarioEditBuffer[key]
    if (original) {
      // restore
      const updatedTestCases = [...testCases]
      const tcIdx = updatedTestCases.findIndex(t => String(t.number) === String(number))
      if (tcIdx >= 0) {
        const scenarios = updatedTestCases[tcIdx].scenarios || []
        const scIdx = scenarios.findIndex(s => String(s.id) === String(id))
        if (scIdx >= 0) {
          const updatedScenarios = [...scenarios]
          updatedScenarios[scIdx] = original
          updatedTestCases[tcIdx] = { ...updatedTestCases[tcIdx], scenarios: updatedScenarios }
          setTestCases(updatedTestCases)
        }
      }
    }
    // clear edit state
    setEditingScenarios((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    setScenarioEditBuffer((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleGenerateTestFromScenario = async (number, scenario, idx) => {
    // idx refers to index of the ticket in testCases
    try {
      // Provide small UI feedback
      setTestResults((prev) => ({ ...prev, [`scenario-${number}-${scenario.id}`]: { loading: true } }))
      const res = await axios.post(`${API_URL}/api/generate-tests-for-scenario/${number}`, { scenario })
      const result = res.data

      // Merge generated test into the ticket's data for display
      const updated = [...testCases]
      const existing = updated[idx] || {}
      const generated = existing.generatedTests || []
      generated.push(result)
      updated[idx] = { ...existing, generatedTests: generated }
      setTestCases(updated)

      setTestResults((prev) => ({ ...prev, [`scenario-${number}-${scenario.id}`]: { loading: false, success: true } }))
      alert(`✅ Test generated for scenario '${scenario.title}'`) 
    } catch (err) {
      console.error(err)
      setTestResults((prev) => ({ ...prev, [`scenario-${number}-${scenario.id}`]: { loading: false, error: err.message } }))
      alert("Error generating test for scenario")
    }
  }

  const handleCustomPromptChange = (number, value) => {
    setCustomPrompts((prev) => ({ ...prev, [number]: value }))
  }

  const handleGenerateTestCustom = async (number, idx, related = []) => {
    setCustomLoadingNumber(number)
    try {
      const res = await axios.post(`${API_URL}/api/generate-test/${number}`, {
        customPrompt: customPrompts[number] || "",
        relatedNumbers: related,
      })

      const cleanedSteps = Array.isArray(res.data.manualSteps)
        ? res.data.manualSteps
        : res.data.manualSteps
            .split(/\n\d+\.\s|\n|^\d+\.\s/)
            .filter((s) => s.trim())
            .map((s) => s.trim())

      const updatedTestCases = [...testCases]
      //updatedTestCases[idx] = { ...updatedTestCases[idx], ...res.data }
      //updatedTestCases[idx] = { ...updatedTestCases[idx], ...res.data, manualSteps: cleanedSteps }
      updatedTestCases[idx] = {
        ...updatedTestCases[idx],
        ...res.data,
        manualSteps: cleanedSteps,
      }
      setTestCases(updatedTestCases)
      alert("✅ Custom test generated for this ticket!")
    } catch (err) {
      alert("Error generating custom test for this ticket")
    }
    setCustomLoadingNumber(null)
    setShowCustomPrompt((prev) => ({ ...prev, [number]: false }))
  }

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : null)
  }

  const handleEditPromptClick = (number) => {
    setShowCustomPrompt((prev) => ({ ...prev, [number]: !prev[number] }))
  }

  const handleSaveTest = async (id, idx) => {
    setSaveLoadingId(id)
    try {
      const res = await axios.post(`${API_URL}/api/save-generated-tests/${id}`)

      const updatedTestCases = [...testCases]
      updatedTestCases[idx] = {
        ...updatedTestCases[idx],
        filename: res.data.filename, // guarda o nome do ficheiro
      }
      setTestCases(updatedTestCases)

      alert(`✅ Test saved for this ticket!\nFile: ${res.data.filename}`)
    } catch (err) {
      alert("Error saving the test!")
    }
    setSaveLoadingId(null)
  }

  const handleRunTest = async (id, filename) => {

    console.log("RunTest called", { id, filename });
    setTestResults((prev) => ({ ...prev, [id]: { loading: true } }))

    if (!filename) {
      setTestResults((prev) => ({
        ...prev,
        [id]: { loading: false, error: "File not available! Save the test first." },
      }))
      return
    }

    // Trigger the test remotely
    try {
      const res = await axios.post(`${API_URL}/api/run-playwright-test/${id}`)
      // Expected response: { status: "pending", testName: filename }
      if (res.data.status === "pending" && res.data.testName) {
        pollTestStatus(id, res.data.testName)
        return
      }
      // If backend is already ready, handle normal result (optional for local)
      setTestResults((prev) => ({ ...prev, [id]: { loading: false, ...res.data } }))
    } catch (err) {
      setTestResults((prev) => ({ ...prev, [id]: { loading: false, error: err.message } }))
    }
  }

  const pollTestStatus = async (id, filename) => {
    let tries = 0
    const maxTries = 60

    while (tries < maxTries) {
      tries++
      try {
        const res = await axios.get(`${API_URL}/api/test-status/${filename}`)
        // Wait for response: { status: "pending"/"completed", reportUrl, publishedUrl, ... }
        if (res.data.status === "pending") {
          setTestResults((prev) => ({ ...prev, [id]: { loading: true } }))
        } else if (res.data.status === "completed") {
          setTestResults((prev) => ({
            ...prev,
            [id]: {
              loading: false,
              success: res.data.conclusion === "success",
              publishedUrl: res.data.publishedUrl,
              runUrl: res.data.runUrl,
              reportUrl: res.data.reportUrl,
              stdout: res.data.stdout,
              stderr: res.data.stderr,
            },
          }))
          break
        }
      } catch (err) {
        setTestResults((prev) => ({ ...prev, [id]: { loading: false, error: err.message } }))
        break
      }
      await new Promise((res) => setTimeout(res, 3000))
    }

    if (tries >= maxTries) {
      setTestResults((prev) => ({ ...prev, [id]: { loading: false, error: "Timeout waiting for test result." } }))
    }
  }

  const openReport = (id) => {
    const result = testResults[id]
    if (!result) return

    if (result.publishedUrl) {
      window.open(result.publishedUrl, "_blank")
    } else if (result.reportUrl) {
      alert("The report is still being processed. Please wait a few minutes and try again.")
    } else if (result.runUrl) {
      window.open(result.runUrl, "_blank")
    } else {
      alert("Report unavailable at the moment.")
    }
  }

  if (!testCases.length) {
    return (
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">Test Cases</Typography>
        <Typography sx={{ mt: 1 }}>No tickets loaded yet.</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Use "Refresh Tickets" on the dashboard to load tickets.
        </Typography>
      </Paper>
    )
  }
  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Typography variant="h6">Test Cases</Typography>
      {testCases.map((tc, i) => (
        <Accordion key={tc.number || i} sx={{ mt: 1 }} expanded={expanded === (tc.number || i)} onChange={handleAccordionChange(tc.number || i)}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography sx={{ flexGrow: 1 }}>{tc.title}</Typography>
            <Link href={tc.url} target="_blank" rel="noreferrer" underline="hover" onClick={(e) => e.stopPropagation()}>
              Open Ticket
            </Link>
          </AccordionSummary>
          <AccordionDetails>
            <Button variant="outlined" size="small" sx={{ mb: 2 }} onClick={() => handleGenerateTest(tc.number, i)} disabled={loadingNumber === tc.number}>
              {loadingNumber === tc.number ? "Generating..." : "Generate Test"}
            </Button>
            <Button variant="outlined" size="small" sx={{ mb: 2, ml: 2 }} onClick={() => handleGenerateScenarios(tc.number, i)} disabled={loadingScenariosNumber === tc.number}>
              {loadingScenariosNumber === tc.number ? "Generating Scenarios..." : "Generate Scenarios"}
            </Button>

            {(tc.manualSteps || tc.playwrightCode || tc.utilsCode) && (
              <Button variant="text" size="small" sx={{ mb: 2, ml: 2 }} onClick={() => handleEditPromptClick(tc.number)}>
                {showCustomPrompt[tc.number] ? "Cancel" : "Edit Prompt & Regenerate"}
              </Button>
            )}

            {/* Scenarios list (if generated) */}
            {(() => {
              const scenariosToRender = tc.scenarios || []
              console.log(`🔍 Rendering scenarios for ticket ${tc.number}:`, scenariosToRender, 'tc.scenarios:', tc.scenarios)
              
              if (!scenariosToRender || scenariosToRender.length === 0) {
                return null
              }
              
              return (
                <Box sx={{ mt: 2, mb: 2, p: 1, border: "1px dashed #ddd", borderRadius: 1 }}>
                  <Typography variant="subtitle1">🔎 Scenarios ({scenariosToRender.length})</Typography>
                  {scenariosToRender.map((sc) => {
                  const key = editKey(tc.number, sc.id)
                  const isEditing = Boolean(editingScenarios[key])
                  // strings for textarea fields
                  const stepsString = Array.isArray(sc.steps) ? sc.steps.join('\n') : (sc.steps || '')
                  const precondString = Array.isArray(sc.preconditions) ? sc.preconditions.join('\n') : (sc.preconditions || '')
                  return (
                    <Box key={sc.id} sx={{ mt: 1, mb: 1, p: 1, backgroundColor: "#fafafa", borderRadius: 1 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography sx={{ fontWeight: 600 }}>{sc.title} {sc.priority ? `(${sc.priority})` : ""}</Typography>
                        <Box>
                          <Button size="small" variant="text" sx={{ mr: 1 }} onClick={() => handleEditScenarioToggle(tc.number, sc, !isEditing)}>
                            {isEditing ? 'Editing' : 'Edit'}
                          </Button>
                          <Button size="small" variant="contained" onClick={() => {
                            // use current scenario from tc.scenarios
                            handleGenerateTestFromScenario(tc.number, sc, i)
                          }} disabled={testResults[`scenario-${tc.number}-${sc.id}`]?.loading}>
                            {testResults[`scenario-${tc.number}-${sc.id}`]?.loading ? "Generating..." : "Generate Test for Scenario"}
                          </Button>
                        </Box>
                      </Box>

                      {!isEditing ? (
                        <>
                          {sc.description && <Typography variant="body2" sx={{ mt: 0.5 }}>{sc.description}</Typography>}
                          {Array.isArray(sc.preconditions) && sc.preconditions.length > 0 && (
                            <>
                              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>Preconditions:</Typography>
                              <ul>
                                {sc.preconditions.map((p, pi) => <li key={pi}><Typography variant="body2">{p}</Typography></li>)}
                              </ul>
                            </>
                          )}
                          {Array.isArray(sc.steps) && sc.steps.length > 0 && (
                            <>
                              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>Steps:</Typography>
                              <ol>
                                {sc.steps.map((s, si) => <li key={si}><Typography variant="body2">{s}</Typography></li>)}
                              </ol>
                            </>
                          )}
                          {sc.expectedResult && <Typography variant="body2" sx={{ mt: 0.5 }}><strong>Expected:</strong> {sc.expectedResult}</Typography>}
                        </>
                      ) : (
                        <Box sx={{ mt: 1 }}>
                          <TextField label="Title" value={sc.title || ''} fullWidth size="small" onChange={(e) => handleChangeScenarioField(tc.number, sc.id, 'title', e.target.value)} />

                          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            <TextField select label="Priority" value={sc.priority || 'Medium'} size="small" onChange={(e) => handleChangeScenarioField(tc.number, sc.id, 'priority', e.target.value)}>
                              <MenuItem value="Low">Low</MenuItem>
                              <MenuItem value="Medium">Medium</MenuItem>
                              <MenuItem value="High">High</MenuItem>
                            </TextField>
                            <TextField label="Expected Result" value={sc.expectedResult || ''} fullWidth size="small" onChange={(e) => handleChangeScenarioField(tc.number, sc.id, 'expectedResult', e.target.value)} />
                          </Box>

                          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Description</Typography>
                          <TextareaAutosize minRows={2} style={{ width: '100%', marginTop: 6 }} value={sc.description || ''} onChange={(e) => handleChangeScenarioField(tc.number, sc.id, 'description', e.target.value)} />

                          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Preconditions (one per line)</Typography>
                          <TextareaAutosize minRows={2} style={{ width: '100%', marginTop: 6 }} value={precondString} onChange={(e) => handleChangeScenarioField(tc.number, sc.id, 'preconditions', e.target.value)} />

                          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Steps (edit, reorder, add/remove)</Typography>
                          <Box sx={{ mt: 1 }}>
                            {(Array.isArray(sc.steps) ? sc.steps : []).map((step, si) => (
                              <Box key={si} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                                <TextField size="small" fullWidth value={step} onChange={(e) => handleChangeStep(tc.number, sc.id, si, e.target.value)} />
                                <Button size="small" onClick={() => handleMoveStep(tc.number, sc.id, si, si - 1)} disabled={si === 0}>↑</Button>
                                <Button size="small" onClick={() => handleMoveStep(tc.number, sc.id, si, si + 1)} disabled={si === (sc.steps?.length || 0) - 1}>↓</Button>
                                <Button size="small" color="error" onClick={() => handleRemoveStep(tc.number, sc.id, si)}>−</Button>
                              </Box>
                            ))}
                            <Button size="small" variant="text" onClick={() => handleAddStep(tc.number, sc.id)}>＋ Add step</Button>
                          </Box>

                          <Box sx={{ mt: 1 }}>
                            <Button size="small" variant="contained" sx={{ mr: 1 }} onClick={() => handleSaveScenarioEdits(tc.number, sc.id)} disabled={Boolean(savingScenarios[editKey(tc.number, sc.id)])}>
                              {savingScenarios[editKey(tc.number, sc.id)] ? 'Saving...' : 'Save'}
                            </Button>
                            <Button size="small" variant="text" onClick={() => handleCancelScenarioEdits(tc.number, sc.id)}>Cancel</Button>
                          </Box>
                        </Box>
                      )}

                      {/* Scenario-specific test result UI */}
                      {(() => {
                        const key = `scenario-${tc.number}-${sc.id}`
                        const sr = testResults[key]
                        if (!sr) return null
                        if (sr.loading) {
                          return (
                            <Box sx={{ mt: 1, p: 1, backgroundColor: "#fff8e1", borderRadius: 1 }}>
                              <Typography variant="body2">⏳ Generating test for this scenario...</Typography>
                            </Box>
                          )
                        }
                        if (sr.success) {
                          // try to find generated test details if available
                          const gen = (tc.generatedTests || []).find(g => String(g.scenarioId) === String(sc.id))
                          return (
                            <Box sx={{ mt: 1, p: 1, backgroundColor: "#e8f5e9", borderRadius: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: "#2e7d32" }}>✅ Test generated</Typography>
                              {gen?.manualSteps && (
                                <>
                                  <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Manual Steps:</Typography>
                                  <ol>
                                    {Array.isArray(gen.manualSteps) ? gen.manualSteps.map((s, si) => <li key={si}><Typography variant="body2">{s}</Typography></li>) : <li><Typography variant="body2">{gen.manualSteps}</Typography></li>}
                                  </ol>
                                </>
                              )}
                              {gen?.playwrightCode && (
                                <pre style={{ background: "#fff", padding: "8px", whiteSpace: "pre-wrap", marginTop: 8 }}>{gen.playwrightCode}</pre>
                              )}
                            </Box>
                          )
                        }
                        if (sr.error) {
                          return (
                            <Box sx={{ mt: 1, p: 1, backgroundColor: "#ffebee", borderRadius: 1 }}>
                              <Typography variant="body2" sx={{ color: "#c62828" }}>❌ Error: {sr.error}</Typography>
                            </Box>
                          )
                        }
                        return null
                      })()}
                    </Box>
                  )
                })}
              </Box>
            )})()}
            {(tc.manualSteps || tc.playwrightCode || tc.utilsCode) && (
              <Button variant="outlined" size="small" sx={{ mb: 2, ml: 2 }} onClick={() => handleSaveTest(tc.number, i)} disabled={saveLoadingId === tc.id}>
                {saveLoadingId === tc.id ? "Saving..." : "Save files"}
              </Button>
            )}
            {(tc.manualSteps || tc.playwrightCode || tc.utilsCode) && (
              <Button
                variant="contained"
                size="small"
                color="success"
                sx={{ mb: 2, ml: 2 }}
                onClick={() => handleRunTest(tc.number, tc.filename)} 
                disabled={saveLoadingId === tc.number}
              >
                Run Test
              </Button>
            )}

            {showCustomPrompt[tc.number] && (
              <Box display="flex" flexDirection="column" gap={2} sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Custom Prompt
                  </Typography>
                  <TextareaAutosize minRows={3} style={{ width: "100%", resize: "vertical", marginBottom: 8 }} value={customPrompts[tc.number] || ""} onChange={(e) => handleCustomPromptChange(tc.number, e.target.value)} placeholder="Enter a custom prompt for this ticket..." />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Related Tickets
                  </Typography>
                  <Autocomplete
                    multiple
                    options={testCases.filter((opt) => opt.number !== tc.number)}
                    getOptionLabel={(opt) => `${opt.number} - ${opt.title}`}
                    onChange={(_, newValue) =>
                      setRelatedNumbers((prev) => ({
                        ...prev,
                        [tc.number]: newValue.map((opt) => opt.number),
                      }))
                    }
                    value={testCases.filter((opt) => (relatedNumbers[tc.number] || []).includes(opt.number))}
                    renderInput={(params) => <TextField {...params} label="Related tickets" />}
                    sx={{ my: 1 }}
                  />
                </Box>
                <Button variant="contained" color="secondary" size="small" onClick={() => handleGenerateTestCustom(tc.number, i, relatedNumbers[tc.number] || [])} disabled={customLoadingNumber === tc.number || !((customPrompts[tc.number] && customPrompts[tc.number].trim().length > 0) || relatedNumbers[tc.number]?.length > 0)}>
                  {customLoadingNumber === tc.number ? "Generating..." : "Regenerate Test"}
                </Button>
              </Box>
            )}

            {tc.body && (
              <>
                <Typography variant="subtitle1">📝 Content</Typography>
                <Typography sx={{ mb: 2 }}>{tc.body}</Typography>
                <Divider sx={{ my: 1 }} />
              </>
            )}
            {tc.manualSteps && (
              <>
                <Typography variant="subtitle1">📋 Manual Steps</Typography>
                <ol>
                  {Array.isArray(tc.manualSteps)
                    ? tc.manualSteps.map((step, j) => <li key={j}>{step}</li>)
                    : tc.manualSteps
                        .split(/\n\d+\.\s|\n|^\d+\.\s/)
                        .filter((s) => s.trim())
                        .map((step, j) => <li key={j}>{step.trim()}</li>)}
                </ol>
                <Divider sx={{ my: 1 }} />
              </>
            )}
            {tc.playwrightCode && (
              <>
                <Typography variant="subtitle1">💻 Playwright Code</Typography>
                <pre style={{ background: "#f5f5f5", padding: "10px", whiteSpace: "pre-wrap" }}>{tc.playwrightCode}</pre>
              </>
            )}
            {tc.utilsCode && tc.utilsCode.trim() && (
              <>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle1">🔧 Helper Functions (utils.js)</Typography>
                <pre style={{ background: "#f5f5f5", padding: "10px", whiteSpace: "pre-wrap" }}>{tc.utilsCode}</pre>
              </>
            )}
            {testResults[tc.number] && (
              <Box sx={{ mt: 2, p: 2, backgroundColor: "#f5f5f5", borderRadius: 2 }}>
                <Typography variant="subtitle1">🧪 Test Result ({testResults[tc.number].loading ? "⏳ Running..." : testResults[tc.number].success ? "✅ Passed" : "❌ Failed"})</Typography>

                {testResults[tc.number].loading ? (
                  <Typography variant="body2" color="text.secondary">
                    Running test...
                  </Typography>
                ) : (
                  <>
                    {testResults[tc.number].stdout && (
                      <>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mt: 1 }}>
                          Output:
                        </Typography>
                        <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.9em" }}>{testResults[tc.number].stdout}</pre>
                      </>
                    )}

                    {testResults[tc.number].stderr && (
                      <>
                        <Typography variant="body2" sx={{ fontWeight: "bold", mt: 1, color: "red" }}>
                          Errors:
                        </Typography>
                        <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.9em", color: "red" }}>{testResults[tc.number].stderr}</pre>
                      </>
                    )}
                  </>
                )}
              </Box>
            )}

            {testResults[tc.number]?.publishedUrl && (
              // <Button variant="outlined" size="small" color="secondary" sx={{ mb: 2, ml: 2 }} onClick={() => openReport(tc.number)}>
              //   📄 View Full Report
              // </Button>
              <div style={{ marginTop: "20px" }}>
                <Typography variant="h6">Full Report</Typography>
                <iframe src={`${testResults[tc.number].publishedUrl}?ts=${Date.now()}`} style={{ width: "100%", height: "600px", border: "1px solid #ccc" }} title="Relatório Playwright" />
              </div>
            )}
            </AccordionDetails>
          </Accordion>
        ))}
    </Paper>
  )
}

export default TestCasesSection
