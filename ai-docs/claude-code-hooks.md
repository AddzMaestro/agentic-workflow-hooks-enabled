# Claude Code Hooks Documentation

## Overview

Hooks are configurable scripts in Claude Code that allow developers to automate and control various aspects of code generation and tool usage. They are defined in settings files and can be triggered at different stages of the development process.

## Configuration Locations

Hooks can be configured in the following settings files (in order of precedence):

- `~/.claude/settings.json` (User settings)
- `.claude/settings.json` (Project settings)
- `.claude/settings.local.json` (Local project settings)

## Hook Structure

Basic hook configuration follows this JSON pattern:

```json
{
  "hooks": {
    "EventName": [
      {
        "matcher": "ToolPattern",
        "hooks": [
          {
            "type": "command",
            "command": "your-command-here"
          }
        ]
      }
    ]
  }
}
```

## Hook Events

The following events can trigger hooks:

1. **PreToolUse**: Runs before tool execution
2. **PostToolUse**: Runs after tool completes successfully
3. **Notification**: Triggered during specific system notifications
4. **UserPromptSubmit**: Runs when a user submits a prompt
5. **Stop**: Runs when the main agent finishes responding
6. **SubagentStop**: Runs when a subagent completes
7. **PreCompact**: Runs before context compaction
8. **SessionStart**: Runs at session initialization
9. **SessionEnd**: Runs when a session terminates

## Hook Input and Output

### Input
Hooks receive JSON input via stdin with session information and event-specific data.

### Output
Hooks can return output through:

1. **Exit Codes**:
   - `0`: Success
   - `2`: Blocking error
   - Other: Non-blocking error

2. **JSON Output**: Provides advanced control with fields like:
   - `continue`: Whether processing should continue
   - `decision`: Allow/block specific actions
   - `additionalContext`: Inject extra information

## Security Considerations

The documentation strongly emphasizes security risks, with a clear disclaimer that hooks execute arbitrary shell commands. Key security best practices include:

- Validate and sanitize inputs
- Use absolute paths
- Quote shell variables
- Block path traversal
- Avoid accessing sensitive files

## Best Practices

When implementing hooks:

1. **Input Validation**: Always validate and sanitize any input received
2. **Path Security**: Use absolute paths and prevent path traversal attacks
3. **Shell Safety**: Properly quote shell variables to prevent injection
4. **Error Handling**: Implement proper error handling and logging
5. **Minimal Permissions**: Run hooks with minimal required permissions
6. **Testing**: Thoroughly test hooks in development environments

## Example Hook Configuration

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write",
        "hooks": [
          {
            "type": "command",
            "command": "npm run format"
          }
        ]
      }
    ],
    "UserPromptSubmit": [
      {
        "matcher": "*",
        "hooks": [
          {
            "type": "command",
            "command": "git add . && git commit -m 'Auto checkpoint'"
          }
        ]
      }
    ]
  }
}
```

This example shows:
- Formatting code after any Write tool usage
- Creating git checkpoints when users submit prompts

---

*Source: [Claude Code Hooks Documentation](https://docs.claude.com/en/docs/claude-code/hooks)*