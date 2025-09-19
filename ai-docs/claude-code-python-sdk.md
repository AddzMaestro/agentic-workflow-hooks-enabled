# Claude Code Python SDK Reference

## Overview

The Claude Code Python SDK provides two primary ways to interact with Claude:

1. `query()`: Creates a new session for each interaction
2. `ClaudeSDKClient`: Maintains a continuous conversation session

## Installation

While not explicitly stated in the document, typically you would install the SDK using pip:

```bash
pip install claude-code-sdk
```

## Choosing Between `query()` and `ClaudeSDKClient`

### `query()` (New Session Each Time)
- Best for one-off tasks
- Independent operations
- Simple automation scripts
- Fresh start each time

### `ClaudeSDKClient` (Continuous Conversation)
- Maintaining conversation context
- Follow-up questions
- Interactive applications
- Session control
- Custom tools and hooks support

## Basic Usage Examples

### Using `query()`

```python
import asyncio
from claude_code_sdk import query, ClaudeCodeOptions

async def main():
    options = ClaudeCodeOptions(
        system_prompt="You are an expert Python developer",
        permission_mode='acceptEdits'
    )

    async for message in query(
        prompt="Create a Python web server",
        options=options
    ):
        print(message)

asyncio.run(main())
```

### Using `ClaudeSDKClient`

```python
import asyncio
from claude_code_sdk import ClaudeSDKClient

async def main():
    async with ClaudeSDKClient() as client:
        # First question
        await client.query("What's the capital of France?")

        async for message in client.receive_response():
            print(message)

        # Follow-up question - Claude remembers context
        await client.query("What's the population of that city?")

        async for message in client.receive_response():
            print(message)

asyncio.run(main())
```

## Key Features

### Custom Tools

You can create custom tools using the `@tool` decorator:

```python
from claude_code_sdk import tool

@tool
def calculate_sum(a: int, b: int) -> int:
    """Calculate the sum of two numbers."""
    return a + b
```

### Permission Modes

The SDK supports different permission modes for controlling Claude's behavior:
- `acceptEdits`: Automatically accept file edits
- `requireConfirmation`: Require user confirmation for actions
- Custom permission handling

### Session Management

With `ClaudeSDKClient`, you can:
- Maintain conversation context across multiple queries
- Control session lifecycle
- Use custom tools and hooks
- Handle streaming responses

## Configuration Options

The `ClaudeCodeOptions` class allows you to configure:
- System prompts
- Permission modes
- Custom tools
- Hooks and event handlers

## Error Handling

The SDK provides proper error handling for:
- Network connectivity issues
- Authentication problems
- Rate limiting
- Invalid requests

## Best Practices

1. Use `query()` for simple, one-off tasks
2. Use `ClaudeSDKClient` for interactive applications
3. Implement proper error handling
4. Use type hints for better code clarity
5. Handle streaming responses appropriately
6. Configure appropriate permission modes for your use case

## Advanced Usage

For more complex scenarios, you can:
- Create custom tool sets
- Implement event hooks
- Handle multiple concurrent sessions
- Integrate with existing Python applications

This SDK provides a comprehensive interface for integrating Claude Code capabilities into Python applications, whether for simple automation tasks or complex interactive systems.