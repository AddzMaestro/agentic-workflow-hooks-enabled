# Claude Code TypeScript SDK Reference

## Overview

The Claude Code TypeScript SDK provides a powerful interface for interacting with Claude's AI capabilities, offering robust tools for developers to build intelligent applications.

## Key Functions

### `query()`

Primary method for interacting with Claude Code. Creates an async generator that streams messages.

```typescript
function query({
  prompt,
  options
}: {
  prompt: string | AsyncIterable<SDKUserMessage>;
  options?: Options;
}): Query
```

#### Parameters
- `prompt`: User input as string or async iterable
- `options`: Optional configuration object

### `tool()`

Creates type-safe Model Context Protocol (MCP) tool definitions.

```typescript
function tool<Schema extends ZodRawShape>(
  name: string,
  description: string,
  inputSchema: Schema,
  handler: (args: z.infer<ZodObject<Schema>>, extra: unknown) => Promise<CallToolResult>
): SdkMcpToolDefinition<Schema>
```

### `createSdkMcpServer()`

Creates an MCP server instance running in the same process.

```typescript
function createSdkMcpServer(options: {
  name: string;
  version?: string;
  tools?: Array<SdkMcpToolDefinition<any>>;
}): McpSdkServerConfigWithInstance
```

## Configuration Options

The SDK offers extensive configuration through the `Options` object, including:
- Permission modes
- Tool allowances/restrictions
- Hooks
- Environment settings
- Model selection
- Session management

## Tool Types

The SDK supports numerous built-in tools:
- `Task`: Launch specialized autonomous agents
- `Bash`: Execute shell commands
- `Edit`: Modify files
- `Read`: Read various file types
- `WebFetch`: Process web content
- `WebSearch`: Perform web searches
- And many more...

## Permission Management

Sophisticated permission controls allow granular management of tool usage, with modes like:
- `default`
- `acceptEdits`
- `bypassPermissions`
- `plan`

## Hooks

Extensive hook system for customizing SDK behavior and integrating with development workflows.

## Usage Examples

The SDK enables powerful AI-driven applications with minimal setup, providing both high-level abstractions and fine-grained control over Claude's capabilities.

## Installation

Install the TypeScript SDK via npm to get started with building intelligent applications powered by Claude Code.

```typescript
// Example usage pattern
import { query, tool, createSdkMcpServer } from '@anthropic-ai/claude-code-sdk';

// Basic query
const response = query({
  prompt: "Hello, Claude!",
  options: { /* configuration */ }
});

// Custom tool definition
const myTool = tool(
  'example-tool',
  'Example tool description',
  { /* schema */ },
  async (args, extra) => {
    // Tool implementation
    return { /* result */ };
  }
);
```

This documentation provides the foundation for leveraging Claude Code's TypeScript SDK in your applications.