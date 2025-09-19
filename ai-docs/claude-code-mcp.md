# Claude Code - Model Context Protocol (MCP)

## Overview

Model Context Protocol (MCP) is an open-source standard for connecting Claude Code to external tools, databases, and APIs. It allows developers to integrate various services and expand Claude's capabilities across different platforms.

## What You Can Do with MCP

Users can leverage MCP to:
- Implement features from issue trackers
- Analyze monitoring data
- Query databases
- Integrate designs
- Automate workflows

## MCP Server Types

### 1. Local Stdio Servers
- Run as local processes
- Ideal for tools needing direct system access
- Example command:
```bash
claude mcp add airtable --env AIRTABLE_API_KEY=YOUR_KEY \
  -- npx -y airtable-mcp-server
```

### 2. Remote SSE Servers
- Use Server-Sent Events for real-time streaming
- Example:
```bash
claude mcp add --transport sse linear https://mcp.linear.app/sse
```

### 3. Remote HTTP Servers
- Use standard request/response patterns
- Example:
```bash
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

## Installation Scopes

### Local Scope
- Private to current project
- Ideal for personal development servers

### Project Scope
- Stored in `.mcp.json`
- Shareable with team members
- Requires approval before use

### User Scope
- Available across all projects
- Useful for personal utility servers

## Server Management Commands

- List servers: `claude mcp list`
- Get server details: `claude mcp get github`
- Remove server: `claude mcp remove github`

## Authentication

- Supports OAuth 2.0 for cloud-based servers
- Use `/mcp` command to authenticate

## Popular MCP Servers

The documentation lists servers across categories like:
- Development & Testing
- Project Management
- Databases
- Payments
- Design
- Infrastructure

## Key Considerations

- Verify server trustworthiness
- Be cautious with untrusted content
- Manage output limits (default 25,000 characters)

## Adding MCP Servers

To add an MCP server to Claude Code:

1. Use the `claude mcp add` command with appropriate parameters
2. Choose the correct transport type (stdio, sse, or http)
3. Provide necessary authentication credentials
4. Specify installation scope (local, project, or user)

## Example Integrations

### Airtable
```bash
claude mcp add airtable --env AIRTABLE_API_KEY=YOUR_KEY \
  -- npx -y airtable-mcp-server
```

### Linear
```bash
claude mcp add --transport sse linear https://mcp.linear.app/sse
```

### Notion
```bash
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

## Best Practices

- Always verify the trustworthiness of MCP servers before installation
- Use project scope for team-shared servers
- Keep authentication credentials secure
- Monitor output limits to prevent overwhelming responses
- Regularly review and update installed servers

## Security Considerations

- MCP servers can access your local environment and external services
- Only install servers from trusted sources
- Review server permissions and capabilities before installation
- Use appropriate authentication methods for sensitive integrations