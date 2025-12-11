# TextDeck

A powerful text editor with integrated sandboxed terminal, designed for non-technical users who want to safely use CLI tools like Claude Code.

## Features

- 📁 **Collapsible File Tree** - Navigate your workspace with ease
- 📝 **Tabbed Editor** - Edit multiple files with syntax highlighting
- 🔀 **Split View** - Side-by-side markdown editing and preview
- 💻 **Sandboxed Terminal** - Safe terminal access restricted to workspace
- 🔒 **Security First** - Cannot access files outside the TextDeck workspace
- 🤖 **Claude Code Ready** - Pre-configured for AI-powered coding assistance

## Supported File Types

- **Markdown (.md)** - Full editing with live preview
- **Text files (.txt)** - Plain text editing
- **DOCX** - Basic viewing (editing support coming soon)
- **PPTX** - Basic viewing support

## Getting Started

### Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. In another terminal, start the Electron app:
   ```bash
   npm start
   ```

### Building for Production

```bash
npm run build
npm run dist
```

## Architecture

### Security Model

TextDeck uses a sandboxed approach where:
- All file operations are restricted to a dedicated workspace directory
- Terminal access is limited to the workspace folder
- No system-level access outside the sandbox
- Perfect for running untrusted or powerful CLI tools safely

### Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Desktop**: Electron
- **Editor**: Monaco Editor (VS Code engine)
- **Terminal**: node-pty with xterm.js
- **File Processing**: mammoth.js for DOCX, remark for Markdown

### Project Structure

```
src/
├── main/           # Electron main process
│   ├── main.ts     # Main application logic
│   └── preload.js  # Secure API bridge
└── renderer/       # React frontend
    ├── components/ # UI components
    ├── types/      # TypeScript definitions
    └── utils/      # Utility functions
```

## Terminal Features

### Pre-installed Commands
- File navigation (`ls`, `pwd`, `cd`)
- Text editing helpers
- Claude Code integration
- Workspace management tools

### Quick Actions
- One-click Claude Code setup
- Workspace initialization
- Development tools installation
- Common command shortcuts

## Roadmap

- [ ] Enhanced DOCX editing support
- [ ] Full PPTX editing capabilities  
- [ ] Plugin system for custom CLI tools
- [ ] Themes and customization
- [ ] Collaborative editing features
- [ ] Cloud workspace sync

## License

MIT License - see LICENSE file for details.

## Contributing

We welcome contributions! Please see CONTRIBUTING.md for guidelines.