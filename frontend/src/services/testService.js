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
