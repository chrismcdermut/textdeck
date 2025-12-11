export interface TerminalPreset {
  name: string
  description: string
  commands: string[]
  environment?: Record<string, string>
}

export const terminalPresets: TerminalPreset[] = [
  {
    name: 'Claude Code Setup',
    description: 'Install and configure Claude Code CLI for TextDeck',
    commands: [
      'echo "📦 Setting up Claude Code for TextDeck..."',
      'curl -fsSL https://claude.ai/install.sh | sh',
      'echo "✅ Claude Code installed successfully!"',
      'echo "💡 You can now use: claude --help"'
    ],
    environment: {
      CLAUDE_CONFIG_PATH: '$TEXTDECK_WORKSPACE/.claude',
      CLAUDE_PROJECT_PATH: '$TEXTDECK_WORKSPACE'
    }
  },
  {
    name: 'Codex CLI Setup', 
    description: 'Install and configure Codex CLI (if available)',
    commands: [
      'echo "📦 Setting up Codex CLI for TextDeck..."',
      'echo "⚠️  Codex CLI installation instructions:"',
      'echo "1. Download from OpenAI developer platform"',
      'echo "2. Place binary in $TEXTDECK_WORKSPACE/bin/"',
      'echo "3. Add API key to environment"'
    ]
  },
  {
    name: 'Workspace Initialization',
    description: 'Initialize TextDeck workspace with common directories',
    commands: [
      'echo "📁 Initializing TextDeck workspace..."',
      'mkdir -p documents notes projects scripts bin',
      'echo "# Welcome to TextDeck" > README.md',
      'echo "# Quick Notes" > notes/quick-notes.md',
      'echo "workspace/" > .gitignore',
      'echo "✅ Workspace initialized!"'
    ]
  },
  {
    name: 'Development Tools',
    description: 'Install common development tools in sandboxed environment',
    commands: [
      'echo "🔧 Installing development tools..."',
      'echo "Note: Limited to workspace-compatible tools"',
      'which git && echo "✅ Git available" || echo "❌ Git not available"',
      'which node && echo "✅ Node.js available" || echo "❌ Node.js not available"',
      'which python3 && echo "✅ Python available" || echo "❌ Python not available"',
      'echo "🛠  Ready for development!"'
    ]
  }
]

export const quickCommands = [
  {
    label: 'Help',
    command: 'help',
    icon: '❓'
  },
  {
    label: 'List Files',
    command: 'ls -la',
    icon: '📁'
  },
  {
    label: 'Claude Help',
    command: 'claude --help',
    icon: '🤖'
  },
  {
    label: 'Clear Terminal',
    command: 'clear',
    icon: '🧹'
  },
  {
    label: 'Show Path',
    command: 'pwd',
    icon: '📍'
  },
  {
    label: 'Create Note',
    command: 'touch notes/$(date +%Y%m%d)-note.md',
    icon: '📝'
  }
]

export const welcomeMessage = `
🚀 Welcome to TextDeck Terminal!

This is a sandboxed terminal environment that only has access to your TextDeck workspace.
Perfect for running Claude Code and other CLI tools safely!

Quick start:
• Type 'help' for available commands
• Use preset commands from the toolbar above
• Install Claude Code with the setup preset
• All your files are automatically sandboxed to this workspace

🔒 Security: This terminal cannot access files outside your TextDeck workspace.
📁 Workspace: ${process.env.TEXTDECK_WORKSPACE || '/workspace'}

Happy coding! 🎉
`