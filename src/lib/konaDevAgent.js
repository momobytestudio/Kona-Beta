const config = require('../config');
const { getHistory, saveExchange } = require('../data/aiHistory');
const { processAiResponse } = require('./aiUtils');

const OWNER = 'momobytestudio';
const REPO = 'Kona-Beta';
const BRANCH = 'feature/kona-self-maintenance';
const API = 'https://api.github.com';
const MAX_FILE_BYTES = 120000;
const conversationQueues = new Map();

const TOOL_DEFINITIONS = [
    {
        type: 'function',
        function: {
            name: 'github_list_files',
            description: 'List files and folders in a directory in the Kona-Beta repository. Use this to explore the codebase.',
            parameters: {
                type: 'object',
                properties: {
                    path: { type: 'string', description: 'Repository directory path. Use an empty string for the root.' }
                },
                required: ['path'],
                additionalProperties: false
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'github_read_file',
            description: 'Read a text file from the Kona-Beta repository default branch or the maintenance branch.',
            parameters: {
                type: 'object',
                properties: {
                    path: { type: 'string' },
                    branch: { type: 'string', enum: ['main', BRANCH] }
                },
                required: ['path'],
                additionalProperties: false
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'github_write_file',
            description: 'Create or update a source-code file on the isolated maintenance branch. Never writes to main. Do not use for secrets, config, environment files, deployment workflows, or dependency manifests.',
            parameters: {
                type: 'object',
                properties: {
                    path: { type: 'string', description: 'Must be an existing or new file under src/, excluding config and secret files.' },
                    content: { type: 'string', description: 'Complete new file contents.' },
                    message: { type: 'string', description: 'Short commit message.' }
                },
                required: ['path', 'content', 'message'],
                additionalProperties: false
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'github_open_pull_request',
            description: 'Open a pull request from the maintenance branch to main after completing and reviewing a coherent change. Never merge it.',
            parameters: {
                type: 'object',
                properties: {
                    title: { type: 'string' },
                    body: { type: 'string' }
                },
                required: ['title', 'body'],
                additionalProperties: false
            }
        }
    }
];

function validatePath(input, writable = false) {
    if (typeof input !== 'string') throw new Error('A repository path is required.');
    const path = input.replace(/\\/g, '/').replace(/^\/+/, '');
    if (path.split('/').some(part => !part || part === '.' || part === '..')) {
        if (path !== '') throw new Error('Invalid repository path.');
    }
    const lower = path.toLowerCase();
    if (/(^|\/)(\.env[^/]*|secrets?[^/]*|credentials?[^/]*|config(\.[^/]*)?)(\/|$)/i.test(lower)) {
        throw new Error('Access to configuration and secret files is blocked.');
    }
    const protectedPaths = [
        'src/commands/prefix/owner/kona.js',
        'src/lib/konadevagent.js',
        'src/client.js',
        'src/commandloader.js'
    ];
    if (writable && (!lower.startsWith('src/') || lower.endsWith('.json') || lower.endsWith('.lock') || protectedPaths.includes(lower) || lower.startsWith('src/data/') || lower.startsWith('src/config'))) {
        throw new Error('This path is protected. Writes are limited to ordinary application source files under src/.');
    }
    return path;
}

function getToken() {
    const token = process.env.KONA_GITHUB_TOKEN;
    if (!token) throw new Error('GitHub write access is not configured. Add KONA_GITHUB_TOKEN to the hosting environment; do not paste it into Discord.');
    return token;
}

async function githubRequest(path, options = {}) {
    const token = getToken();
    const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${token}`,
            'X-GitHub-Api-Version': '2022-11-28',
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        signal: AbortSignal.timeout(20000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message = data.message || `GitHub API returned HTTP ${response.status}`;
        throw new Error(message);
    }
    return data;
}

async function listFiles(args) {
    const path = validatePath(args.path || '');
    const suffix = path ? `/${encodePath(path)}` : '';
    const data = await githubRequest(`/repos/${OWNER}/${REPO}/contents${suffix}?ref=main`);
    if (!Array.isArray(data)) return { path, type: data.type, name: data.name };
    return data.map(item => ({
        name: item.name,
        path: item.path,
        type: item.type,
        size: item.size
    }));
}

async function readFile(args) {
    const path = validatePath(args.path);
    const branch = args.branch === BRANCH ? BRANCH : 'main';
    const data = await githubRequest(`/repos/${OWNER}/${REPO}/contents/${encodePath(path)}?ref=${encodeURIComponent(branch)}`);
    if (Array.isArray(data) || data.type !== 'file') throw new Error('The requested path is not a file.');
    if (data.size > MAX_FILE_BYTES) throw new Error('File is too large to read through this tool.');
    if (data.encoding !== 'base64') throw new Error('GitHub returned an unsupported file encoding.');
    return {
        path,
        branch,
        content: Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf8')
    };
}

function encodePath(path) {
    return path.split('/').map(encodeURIComponent).join('/');
}

async function writeFile(args) {
    const path = validatePath(args.path, true);
    if (typeof args.content !== 'string' || Buffer.byteLength(args.content, 'utf8') > MAX_FILE_BYTES) {
        throw new Error('Source file content must be under 120 KB.');
    }
    if (!args.message || args.message.length > 120) throw new Error('A short commit message is required.');

    let existing = null;
    try {
        existing = await githubRequest(`/repos/${OWNER}/${REPO}/contents/${encodePath(path)}?ref=${encodeURIComponent(BRANCH)}`);
    } catch (error) {
        if (!/not found/i.test(error.message)) throw error;
    }

    const payload = {
        message: args.message,
        content: Buffer.from(args.content, 'utf8').toString('base64'),
        branch: BRANCH
    };
    if (existing?.sha) payload.sha = existing.sha;

    const result = await githubRequest(`/repos/${OWNER}/${REPO}/contents/${encodePath(path)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
    });
    return {
        success: true,
        path,
        branch: BRANCH,
        commit: result.commit?.sha,
        note: 'Saved only to the isolated maintenance branch. The production main branch was not changed.'
    };
}

async function openPullRequest(args) {
    const result = await githubRequest(`/repos/${OWNER}/${REPO}/pulls`, {
        method: 'POST',
        body: JSON.stringify({
            title: args.title,
            body: args.body,
            head: BRANCH,
            base: 'main',
            draft: true
        })
    });
    return {
        success: true,
        number: result.number,
        url: result.html_url,
        state: result.state,
        draft: result.draft,
        note: 'Draft PR created for owner review. It was not merged.'
    };
}

async function executeTool(name, args) {
    switch (name) {
        case 'github_list_files': return await listFiles(args);
        case 'github_read_file': return await readFile(args);
        case 'github_write_file': return await writeFile(args);
        case 'github_open_pull_request': return await openPullRequest(args);
        default: throw new Error('Tool is not available.');
    }
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getRateLimitWait(response, message) {
    const retryMatch = message.match(/try again in\s+([\d.]+)s/i);
    const headerSeconds = Number(response.headers.get('retry-after'));
    const seconds = retryMatch ? Number(retryMatch[1]) : headerSeconds;
    if (Number.isFinite(seconds) && seconds > 0) {
        return Math.ceil(seconds * 1000) + 300;
    }
    return 5000;
}

async function makeGroqRequest(messages, apiKey) {
    for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            signal: AbortSignal.timeout(45000),
            headers: {
                Authorization: \`Bearer \${apiKey}\`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'openai/gpt-oss-120b',
                messages,
                tools: TOOL_DEFINITIONS,
                tool_choice: 'auto',
                parallel_tool_calls: false,
                max_tokens: 1200,
                temperature: 0.2
            })
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok) return data.choices?.[0]?.message;

        const message = data.error?.message || \`AI request failed (\${response.status})\`;
        if (response.status !== 429 || attempt === 2) {
            throw new Error(message);
        }

        const delay = getRateLimitWait(response, message);
        if (delay > 30000) {
            throw new Error(\`Groq rate limit: please retry in about \${Math.ceil(delay / 1000)} seconds.\`);
        }
        console.warn(\`[KONA ASSISTANT] Groq rate limit reached; retrying in \${Math.ceil(delay / 1000)}s.\`);
        await wait(delay);
    }
    throw new Error('Groq request could not be completed after rate-limit retries.');
}

async function generateKonaDevResponseInternal({ userId, channelId, guildId, prompt, systemPrompt }) {
    if (userId !== config.OWNER_ID) throw new Error('Owner access required.');
    const keys = [
        config.GROQ?.API_KEY,
        config.GROQ?.API_KEY_2,
        config.GROQ?.API_KEY_3,
        config.GROQ?.API_KEY_4
    ].filter(Boolean);
    if (!keys.length) throw new Error('The existing Groq API configuration is unavailable.');

    const history = await getHistory(userId, channelId, guildId);
    // Keep the prompt compact: every tool round resends the full message list,
    // so long history quickly consumes the shared Groq tokens-per-minute budget.
    const messages = [
        { role: 'system', content: systemPrompt },
        ...history.slice(-4).map(item => ({
            role: item.role,
            content: typeof item.content === 'string' ? item.content.slice(-1200) : item.content
        })),
        { role: 'user', content: prompt }
    ];

    let finalContent = '';
    let lastError = null;
    for (const key of keys) {
        try {
            for (let round = 0; round < 4; round++) {
                const assistantMessage = await makeGroqRequest(messages, key);
                if (!assistantMessage) throw new Error('The AI provider returned an empty response.');
                messages.push(assistantMessage);

                if (!assistantMessage.tool_calls?.length) {
                    finalContent = assistantMessage.content || 'I could not produce a response.';
                    break;
                }

                for (const call of assistantMessage.tool_calls) {
                    let result;
                    try {
                        const args = JSON.parse(call.function.arguments || '{}');
                        result = await executeTool(call.function.name, args);
                    } catch (error) {
                        result = { error: error.message };
                    }
                    messages.push({
                        role: 'tool',
                        tool_call_id: call.id,
                        content: JSON.stringify(result).slice(0, 4500)
                    });
                }
            }
            if (!finalContent) throw new Error('Tool-call limit reached before a final answer.');
            break;
        } catch (error) {
            lastError = error;
            finalContent = '';
        }
    }
    if (!finalContent) throw lastError || new Error('Kona could not complete the request.');

    const safeContent = processAiResponse(finalContent);
    try {
        await saveExchange(guildId, channelId, userId, prompt, safeContent);
    } catch (error) {
        console.error('[KONA ASSISTANT] Failed to save conversation history:', error.message);
    }
    return { success: true, content: safeContent };
}

function generateKonaDevResponse(options) {
    const { userId, channelId, guildId } = options || {};
    if (!userId || !channelId || !guildId) {
        return generateKonaDevResponseInternal(options);
    }

    // Serialize each owner's conversation so simultaneous requests cannot read
    // stale history or save exchanges out of order.
    const queueKey = JSON.stringify([guildId, channelId, userId]);
    const previous = conversationQueues.get(queueKey) || Promise.resolve();
    const current = previous.catch(() => {}).then(() => generateKonaDevResponseInternal(options));
    conversationQueues.set(queueKey, current);

    return current.finally(() => {
        if (conversationQueues.get(queueKey) === current) {
            conversationQueues.delete(queueKey);
        }
    });
}

module.exports = { generateKonaDevResponse };
