# Jira MCP Server
This repository provides a Model Context Protocol (MCP) server for Jira. It allows you to connect Jira with Cursor or Amazon Q so that you can search, read, and create Jira issues directly from your AI coding assistant.

## 🚀 Features
- Search issues in Jira using JQL  
- Get issue details  
- Create new issues  

## 📦 Installation
```bash
git clone https://github.com/abhijeetraj900/jira-mcp.git
cd jira-mcp
npm install
```



## 🔑 Jira API Token Setup

Go to Atlassian API Token

Click Create API Token

Copy and save it (you’ll need it in your config)

⚙️ Configuration

In your MCP client (Cursor or Amazon Q), edit the mcp.json (or relevant config file):

```bash
{
  "mcpServers": {
    "jira-mcp": {
      "command": "node",
      "args": ["D:\\jira-mcp\\index.mjs"],
      "env": {
        "JIRA_BASE_URL": "https://your-domain.atlassian.net",
        "JIRA_EMAIL": "your-email@example.com",
        "JIRA_API_TOKEN": "your_api_token_here"
      }
    }
  }
}
```


 ## ⚠️ Replace values with your actual Jira URL, email, and API token.

## ▶️ Running

Start your MCP client (Cursor / Amazon Q). Check the logs and you should see:
Connected to jira-mcp  
Registered tools: jira_search_issues, jira_get_issue, jira_create_issue  
🛠️ Usage Examples

## Search issues
```bash
{
  "tool": "jira_search_issues",
  "args": {
    "jql": "project = SCRUM ORDER BY created DESC",
    "maxResults": 5
  }
}

```

## Create an issue
```bash
{
  "tool": "jira_create_issue",
  "args": {
    "projectKey": "SCRUM",
    "summary": "New task from MCP",
    "description": "Created via jira-mcp server",
    "issueType": "Task"
  }
}
```

## 💻 Running Locally for Testing
```bash
$env:JIRA_BASE_URL="https://your-domain.atlassian.net"
$env:JIRA_EMAIL="you@example.com"
$env:JIRA_API_TOKEN="your_api_token_here"
node index.mjs
```

## 📂 Project Structure
```bash
jira-mcp/
│── index.mjs       # Main MCP server
│── package.json    # Dependencies
│── README.md       # Documentation

```

