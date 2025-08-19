// index.mjs
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const {
  JIRA_BASE_URL,     // e.g. https://your-domain.atlassian.net
  JIRA_EMAIL,        // your Atlassian email
  JIRA_API_TOKEN     // your API token
} = process.env;

if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
  console.error("Missing JIRA_* env vars. Set JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN.");
  process.exit(1);
}

const authHeader = "Basic " + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64");

async function jiraFetch(path, options = {}) {
  const url = new URL(path, JIRA_BASE_URL).toString();
  const res = await fetch(url, {
    method: options.method || "GET",
    headers: {
      "Authorization": authHeader,
      "Accept": "application/json",
      "Content-Type": "application/json",
      ...options.headers
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Jira ${options.method || "GET"} ${url} failed: ${res.status} ${text}`);
  }
  return res.status === 204 ? null : res.json();
}

const server = new McpServer({ name: "jira-mcp", version: "1.0.0" });

// Tool: search issues by JQL
server.registerTool(
  "jira_search_issues",
  {
    title: "Search Jira issues (JQL)",
    description: "Search issues via JQL",
    inputSchema: { jql: z.string(), maxResults: z.number().int().min(1).max(100).default(25) }
  },
  async ({ jql, maxResults }) => {
    const data = await jiraFetch(`/rest/api/3/search?jql=${encodeURIComponent(jql)}&maxResults=${maxResults}`);
    const lines = (data.issues || []).map(i => `${i.key} — ${i.fields?.summary ?? ""}`);
    return { content: [{ type: "text", text: lines.join("\n") || "No matches" }] };
  }
);

// Tool: get one issue
server.registerTool(
  "jira_get_issue",
  {
    title: "Get Jira issue details",
    description: "Fetch a single issue by key",
    inputSchema: { issueKey: z.string() }
  },
  async ({ issueKey }) => {
    const data = await jiraFetch(`/rest/api/3/issue/${encodeURIComponent(issueKey)}`);
    const text = `${data.key} — ${data.fields?.summary}\nStatus: ${data.fields?.status?.name}\nAssignee: ${data.fields?.assignee?.displayName ?? "Unassigned"}`;
    return { content: [{ type: "text", text }] };
  }
);

// Tool: create issue
server.registerTool(
  "jira_create_issue",
  {
    title: "Create Jira issue",
    description: "Create a new issue in a project",
    inputSchema: {
      projectKey: z.string(),
      summary: z.string(),
      description: z.string().optional(),
      issueType: z.string().default("Task"),
      assigneeAccountId: z.string().optional()
    }
  },
  async ({ projectKey, summary, description, issueType, assigneeAccountId }) => {
    const body = {
      fields: {
        project: { key: projectKey },
        summary,
        issuetype: { name: issueType },
        ...(description ? { description } : {}),
        ...(assigneeAccountId ? { assignee: { accountId: assigneeAccountId } } : {})
      }
    };
    const result = await jiraFetch(`/rest/api/3/issue`, { method: "POST", body });
    return { content: [{ type: "text", text: `Created ${result.key}` }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
