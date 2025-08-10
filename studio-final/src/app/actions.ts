'use server';

import fetch from 'node-fetch';

const JUDGE0_API_HOST = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY || 'fd244d5fcdmsh46845a78389f784p13e99cjsn72a2c44d4567';

// Mapping our language names to Judge0 language IDs
const languageToId: Record<string, number> = {
  javascript: 93, // Node.js
  python: 71,
  java: 62,
  c: 50,
  cpp: 54,
};

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function executeCode(
  input: { code: string, language: string, stdin: string }
): Promise<{ output: string } | { error: string }> {
  if (!input.code || !input.code.trim()) {
    return { error: 'Cannot execute empty code.' };
  }
  
  const languageId = languageToId[input.language];
  if (!languageId) {
    return { error: `Language '${input.language}' is not supported for execution.` };
  }

  if (!JUDGE0_API_HOST || !JUDGE0_API_KEY) {
    return { error: 'Judge0 API is not configured. Please set JUDGE0_API_HOST and JUDGE0_API_KEY in your environment variables.' };
  }

  try {
    // 1. Create a submission
    const submissionResponse = await fetch(`https://${JUDGE0_API_HOST}/submissions?base64_encoded=false&wait=false`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-rapidapi-key': JUDGE0_API_KEY,
        'x-rapidapi-host': JUDGE0_API_HOST,
      },
      body: JSON.stringify({
        source_code: input.code,
        language_id: languageId,
        stdin: input.stdin,
      }),
    });

    if (!submissionResponse.ok) {
      const errorBody = await submissionResponse.text();
      return { error: `Failed to create submission: ${submissionResponse.statusText} - ${errorBody}` };
    }

    const submission = await submissionResponse.json() as { token: string };
    const { token } = submission;

    // 2. Poll for the result
    let resultResponse;
    let resultData;
    let attempts = 0;
    const maxAttempts = 10;
    
    while (attempts < maxAttempts) {
      await sleep(1000); // wait for 1 second before polling
      resultResponse = await fetch(`https://${JUDGE0_API_HOST}/submissions/${token}?base64_encoded=false`, {
        method: 'GET',
        headers: {
          'x-rapidapi-key': JUDGE0_API_KEY,
          'x-rapidapi-host': JUDGE0_API_HOST,
        },
      });

      if (!resultResponse.ok) {
        return { error: `Failed to get result: ${resultResponse.statusText}` };
      }
      
      resultData = await resultResponse.json() as { status: { id: number }, stdout: string | null, stderr: string | null, compile_output: string | null };

      // Status IDs 1 (In Queue) and 2 (Processing) mean keep polling.
      if (resultData.status.id > 2) {
        break;
      }
      attempts++;
    }

    if (attempts >= maxAttempts) {
      return { error: 'Execution timed out.' };
    }

    // 3. Return the result
    if (resultData?.stderr) {
      return { output: resultData.stderr };
    }
    if (resultData?.compile_output) {
      return { output: resultData.compile_output };
    }
    return { output: resultData?.stdout || 'Execution finished with no output.' };

  } catch (e: any) {
    console.error('Judge0 Execution Error:', e);
    return { error: e.message || 'An unexpected error occurred during execution.' };
  }
}
