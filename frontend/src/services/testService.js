import api from './api';

function extractError(err, fallback) {
  const detail = err.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
  }
  return err.message || fallback;
}

/**
 * Create a new TestRun via POST /api/tests.
 */
export async function createTest(payload) {
  try {
    const response = await api.post('/tests', payload);
    return { ok: true, data: response.data?.data, message: response.data?.message };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to save test configuration.'),
    };
  }
}

/**
 * Fetch saved TestRun records via GET /api/tests.
 */
export async function getTests(limit = 50, offset = 0) {
  try {
    const response = await api.get('/tests', { params: { limit, offset } });
    return { ok: true, data: response.data?.data ?? [] };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to fetch saved tests.'),
    };
  }
}

/**
 * Fetch a single TestRun by ID via GET /api/tests/{test_id}.
 */
export async function getTestById(testId) {
  try {
    const response = await api.get(`/tests/${testId}`);
    return { ok: true, data: response.data?.data };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to fetch test details.'),
    };
  }
}

/**
 * Delete a TestRun by ID via DELETE /api/tests/{test_id}.
 */
export async function deleteTest(testId) {
  try {
    const response = await api.delete(`/tests/${testId}`);
    return { ok: true, message: response.data?.message };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to delete test.'),
    };
  }
}

/**
 * Fetch saved responses for a TestRun via GET /api/tests/{test_id}/responses.
 */
export async function getTestResponses(testId) {
  try {
    const response = await api.get(`/tests/${testId}/responses`);
    return { ok: true, data: response.data?.data ?? [] };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to fetch test responses.'),
    };
  }
}

/**
 * Generate and save an AI response for a specific language via POST /api/ai/generate.
 */
export async function generateAIResponse(payload) {
  try {
    const response = await api.post('/ai/generate', payload, { timeout: 60000 });
    return { ok: true, data: response.data?.data };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to generate AI response.'),
    };
  }
}

/**
 * Check local Ollama runtime and model availability via GET /api/ai/status.
 */
export async function getLocalAIStatus(modelName) {
  try {
    const response = await api.get('/ai/status', {
      params: modelName ? { model_name: modelName } : undefined,
    });
    return { ok: true, data: response.data?.data };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Unable to check local Ollama status.'),
    };
  }
}

/**
 * Check custom LoRA evaluator and fine-tuning status via GET /api/evaluations/status.
 */
export async function getEvaluatorStatus() {
  try {
    const response = await api.get('/evaluations/status');
    return { ok: true, data: response.data?.data };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Unable to check evaluator status.'),
    };
  }
}

/**
 * Fetch registered AI models across all providers via GET /api/models.
 */
export async function getAvailableModels() {
  try {
    const response = await api.get('/models');
    return { ok: true, data: response.data?.data ?? [] };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Unable to fetch available AI models.'),
    };
  }
}

/**
 * Run cross-lingual evaluation for a saved TestRun via POST /api/evaluations/run.
 */
export async function runEvaluation(testId, forceRerun = false) {
  try {
    const response = await api.post('/evaluations/run', {
      test_run_id: Number(testId),
      force_rerun: Boolean(forceRerun),
    });
    return { ok: true, data: response.data?.data };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to run evaluation.'),
    };
  }
}

/**
 * Fetch persisted evaluation results for a TestRun via GET /api/evaluations/{test_id}.
 */
export async function getEvaluationResults(testId) {
  try {
    const response = await api.get(`/evaluations/${testId}`);
    return { ok: true, data: response.data?.data };
  } catch (err) {
    return {
      ok: false,
      error: extractError(err, 'Failed to fetch evaluation results.'),
    };
  }
}

/**
 * Download an evaluation report as PDF or CSV via /api/evaluations/{test_id}/export/{format}.
 */
export async function downloadEvaluationReport(testId, format) {
  try {
    const response = await api.get(`/evaluations/${testId}/export/${format}`, {
      responseType: 'blob',
    });
    const contentType =
      format === 'pdf' ? 'application/pdf' : 'text/csv;charset=utf-8';
    const blob = new Blob([response.data], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bhashaguard_report_test_${testId}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return { ok: true };
  } catch (err) {
    let message = `Failed to export ${format.toUpperCase()} report.`;
    if (err.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const parsed = JSON.parse(text);
        if (parsed?.detail) message = parsed.detail;
      } catch {
        // ignore JSON parse error on non-JSON blob
      }
    } else {
      message = extractError(err, message);
    }
    return { ok: false, error: message };
  }
}
