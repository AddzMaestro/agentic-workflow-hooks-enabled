# Subagents in Claude Code

## Definition
Subagents are specialized AI assistants with unique characteristics:
- Have a specific purpose and expertise area
- Use a separate context window
- Can be configured with specific tools
- Include a custom system prompt guiding behavior

## Key Benefits
1. **Context preservation** - Subagents maintain their own context window, preventing information loss
2. **Specialized expertise** - Each subagent can be tailored for specific tasks or domains
3. **Reusability** - Once created, subagents can be used across different projects and sessions
4. **Flexible permissions** - Control which tools each subagent can access

## Creation Process
To create a subagent:
1. Open subagents interface with `/agents`
2. Select "Create New Agent"
3. Define subagent details
4. Save and use

## Configuration Details

### Storage Locations
- **Project subagents**: `.claude/agents/`
- **User subagents**: `~/.claude/agents/`

### File Format
Markdown file with YAML frontmatter:
```markdown
---
name: your-sub-agent-name
description: When this subagent should be invoked
tools: tool1, tool2, tool3  # Optional
model: sonnet  # Optional
---

System prompt defining subagent's role and capabilities
```

### Configuration Fields
- `name`: Unique identifier for the subagent
- `description`: Clear explanation of the subagent's purpose
- `tools`: Optional list of tools the subagent can access
- `model`: Optional model selection for the subagent

## Usage Methods
1. **Automatic delegation** - Claude automatically selects appropriate subagents based on context
2. **Explicit invocation** - Directly mention the subagent by name to invoke it

## Example Subagents
Claude Code includes several built-in example subagents:
- **Code Reviewer** - Specialized in code review and quality assessment
- **Debugger** - Focused on identifying and fixing bugs
- **Data Scientist** - Tailored for data analysis and machine learning tasks

## Best Practices
- **Create focused subagents** - Design each subagent for a specific purpose
- **Write detailed prompts** - Provide clear instructions for the subagent's behavior
- **Limit tool access** - Only grant necessary tools to each subagent
- **Use version control** - Track changes to subagent configurations
- **Start with Claude-generated agents** - Use existing examples as starting points

## Advanced Features
- **Chaining subagents** - Use multiple subagents in sequence for complex workflows
- **Dynamic subagent selection** - Allow Claude to choose the most appropriate subagent automatically

## Summary
Subagents in Claude Code provide a powerful way to create specialized AI assistants that maintain context, offer focused expertise, and can be reused across projects. They enable more efficient and targeted assistance for specific development tasks while maintaining flexibility in tool access and configuration.