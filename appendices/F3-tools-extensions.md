# Appendix F3: Tools & Configuration Deep Dive

**Essential Tools, Extensions, and Configuration for Maximum Productivity**

This appendix provides comprehensive guidance on tooling setup, configuration, and optimization.

---

## 🔧 VS Code Extensions

### Essential Extensions (Must-Have)

#### 1. **C# Dev Kit** (`ms-dotnettools.csdevkit`)
```bash
code --install-extension ms-dotnettools.csdevkit
```
**Features:**
- IntelliSense for C#
- Debugging support
- Test explorer
- Solution explorer

**Configuration (`settings.json`):**
```json
{
  "omnisharp.enableRoslynAnalyzers": true,
  "omnisharp.enableEditorConfigSupport": true,
  "omnisharp.enableImportCompletion": true,
  "csharp.format.enable": true,
  "csharp.suppressDotnetRestoreNotification": true
}
```

---

#### 2. **Angular Language Service** (`angular.ng-template`)
```bash
code --install-extension angular.ng-template
```
**Features:**
- Template IntelliSense
- Error detection in templates
- Navigation to component definition
- Quick fixes

**Configuration:**
```json
{
  "angular.enable-strict-mode-prompt": false,
  "angular.log": "off"
}
```

---

#### 3. **ESLint** (`dbaeumer.vscode-eslint`)
```bash
code --install-extension dbaeumer.vscode-eslint
```
**Features:**
- Real-time linting
- Auto-fix on save
- Custom rules

**Configuration:**
```json
{
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact"
  ],
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

---

#### 4. **Prettier** (`esbenp.prettier-vscode`)
```bash
code --install-extension esbenp.prettier-vscode
```
**Features:**
- Code formatting
- Consistent style
- Multiple language support

**Configuration:**
```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[csharp]": {
    "editor.defaultFormatter": "ms-dotnettools.csharp"
  }
}
```

---

#### 5. **GitLens** (`eamodio.gitlens`)
```bash
code --install-extension eamodio.gitlens
```
**Features:**
- Git blame annotations
- File/line history
- Commit search
- Repository visualization

**Configuration:**
```json
{
  "gitlens.codeLens.enabled": true,
  "gitlens.currentLine.enabled": true,
  "gitlens.hovers.currentLine.over": "line"
}
```

---

#### 6. **Docker** (`ms-azuretools.vscode-docker`)
```bash
code --install-extension ms-azuretools.vscode-docker
```
**Features:**
- Dockerfile IntelliSense
- Docker Compose support
- Container management
- Image registry integration

**Configuration:**
```json
{
  "docker.showStartPage": false,
  "docker.dockerPath": "docker"
}
```

---

### Productivity Boosters

#### 7. **REST Client** (`humao.rest-client`)
Test APIs directly in VS Code without Postman.

**Usage (`test.http`):**
```http
### Get all products
GET http://localhost:5000/api/products
Content-Type: application/json

### Create product
POST http://localhost:5000/api/products
Content-Type: application/json
Authorization: Bearer {{$dotenv TOKEN}}

{
  "name": "Laptop",
  "price": 999.99
}

### Update product
PUT http://localhost:5000/api/products/1
Content-Type: application/json

{
  "name": "Updated Laptop",
  "price": 899.99
}
```

---

#### 8. **Better Comments** (`aaron-bond.better-comments`)
Colorize comments for better organization.

```typescript
// * Important note
// ! Deprecated code
// ? Why does this work?
// TODO: Implement feature
// @param username The user's name
```

---

#### 9. **Error Lens** (`usernamehw.errorlens`)
Inline error/warning display for immediate feedback.

**Configuration:**
```json
{
  "errorLens.enabled": true,
  "errorLens.delay": 500,
  "errorLens.enabledDiagnosticLevels": ["error", "warning"]
}
```

---

#### 10. **Auto Rename Tag** (`formulahendry.auto-rename-tag`)
Automatically rename paired HTML/XML tags.

---

### Debug Configuration

#### Angular Debug Configuration (`.vscode/launch.json`)
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Angular: Chrome",
      "url": "http://localhost:4200",
      "webRoot": "${workspaceFolder}",
      "sourceMaps": true,
      "sourceMapPathOverrides": {
        "webpack:/*": "${workspaceFolder}/*"
      }
    }
  ]
}
```

#### .NET Debug Configuration
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": ".NET Core Launch (web)",
      "type": "coreclr",
      "request": "launch",
      "preLaunchTask": "build",
      "program": "${workspaceFolder}/bin/Debug/net8.0/YourApp.dll",
      "args": [],
      "cwd": "${workspaceFolder}",
      "stopAtEntry": false,
      "env": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  ]
}
```

---

## 🎨 Recommended VS Code Settings

### Complete `settings.json`

```json
{
  // Editor
  "editor.fontSize": 14,
  "editor.fontFamily": "Fira Code, Consolas, 'Courier New', monospace",
  "editor.fontLigatures": true,
  "editor.tabSize": 2,
  "editor.insertSpaces": true,
  "editor.detectIndentation": true,
  "editor.formatOnSave": true,
  "editor.formatOnPaste": true,
  "editor.codeActionsOnSave": {
    "source.fixAll": true,
    "source.organizeImports": true
  },
  "editor.bracketPairColorization.enabled": true,
  "editor.guides.bracketPairs": true,
  "editor.inlineSuggest.enabled": true,
  "editor.suggestSelection": "first",
  "editor.minimap.enabled": false,
  "editor.lineNumbers": "on",
  "editor.renderWhitespace": "boundary",
  
  // Files
  "files.autoSave": "onFocusChange",
  "files.exclude": {
    "**/node_modules": true,
    "**/.git": true,
    "**/bin": true,
    "**/obj": true,
    "**/.vs": true
  },
  "files.watcherExclude": {
    "**/node_modules/**": true,
    "**/.git/objects/**": true,
    "**/bin/**": true,
    "**/obj/**": true
  },
  
  // Terminal
  "terminal.integrated.fontSize": 13,
  "terminal.integrated.fontFamily": "Cascadia Code, Consolas",
  "terminal.integrated.cursorStyle": "line",
  "terminal.integrated.cursorBlinking": true,
  
  // TypeScript/JavaScript
  "typescript.updateImportsOnFileMove.enabled": "always",
  "typescript.preferences.importModuleSpecifier": "relative",
  "javascript.updateImportsOnFileMove.enabled": "always",
  
  // Git
  "git.autofetch": true,
  "git.confirmSync": false,
  "git.enableSmartCommit": true,
  
  // Prettier
  "prettier.semi": true,
  "prettier.singleQuote": true,
  "prettier.trailingComma": "es5",
  "prettier.printWidth": 100,
  
  // Search
  "search.exclude": {
    "**/node_modules": true,
    "**/bower_components": true,
    "**/*.code-search": true,
    "**/bin": true,
    "**/obj": true,
    "**/.angular": true
  }
}
```

---

## 🔨 Git Configuration

### Global Git Config

```bash
# Identity
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Editor
git config --global core.editor "code --wait"

# Default branch
git config --global init.defaultBranch main

# Line endings
git config --global core.autocrlf true  # Windows
git config --global core.autocrlf input # macOS/Linux

# Colors
git config --global color.ui auto

# Aliases
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.unstage 'reset HEAD --'
git config --global alias.last 'log -1 HEAD'
git config --global alias.lg "log --graph --pretty=format:'%Cred%h%Creset -%C(yellow)%d%Creset %s %Cgreen(%cr) %C(bold blue)<%an>%Creset' --abbrev-commit"

# Pull strategy
git config --global pull.rebase false  # merge (default)
# git config --global pull.rebase true  # rebase

# Credential helper
git config --global credential.helper cache  # Linux/macOS
# git config --global credential.helper manager-core  # Windows
```

### `.gitignore` Template

```gitignore
# .NET
bin/
obj/
*.user
*.suo
.vs/
appsettings.Development.json
appsettings.*.json

# Angular
node_modules/
dist/
.angular/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db
desktop.ini

# Environment
.env
.env.local
.env.*.local

# Docker
docker-compose.override.yml

# Azure
.azure/
```

---

## 🐳 Docker Configuration

### Docker Desktop Settings

**Resources:**
- **CPUs:** 4 (minimum)
- **Memory:** 8 GB (minimum)
- **Swap:** 1 GB
- **Disk image size:** 60 GB

**Docker Engine (`daemon.json`):**
```json
{
  "builder": {
    "gc": {
      "enabled": true,
      "defaultKeepStorage": "20GB"
    }
  },
  "experimental": false,
  "features": {
    "buildkit": true
  },
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

### Docker Compose Best Practices

```yaml
version: '3.8'

services:
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: ecommerce-sql
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrong@Passw0rd
      - MSSQL_PID=Developer
    ports:
      - "1433:1433"
    volumes:
      - sqldata:/var/opt/mssql
    networks:
      - backend
    healthcheck:
      test: /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -Q "SELECT 1" || exit 1
      interval: 10s
      timeout: 3s
      retries: 10
      start_period: 10s
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: ecommerce-redis
    ports:
      - "6379:6379"
    volumes:
      - redisdata:/data
    networks:
      - backend
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    restart: unless-stopped

volumes:
  sqldata:
    driver: local
  redisdata:
    driver: local

networks:
  backend:
    driver: bridge
```

---

## 🔐 Environment Variables

### .NET Configuration

**`appsettings.json`** (checked into git):
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=ECommerce;User Id=sa;Password=PLACEHOLDER;TrustServerCertificate=True"
  }
}
```

**`appsettings.Development.json`** (in `.gitignore`):
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug",
      "Microsoft.AspNetCore": "Information"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=ECommerce;User Id=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=True"
  },
  "Redis": {
    "Configuration": "localhost:6379"
  },
  "AzureServiceBus": {
    "ConnectionString": "Endpoint=sb://..."
  }
}
```

**User Secrets (for sensitive data):**
```bash
# Initialize user secrets
dotnet user-secrets init

# Set secrets
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=..."
dotnet user-secrets set "ApiKeys:OpenAI" "sk-..."

# List secrets
dotnet user-secrets list
```

---

### Angular Configuration

**`environment.ts`** (development):
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  enableDebug: true,
  logLevel: 'debug'
};
```

**`environment.prod.ts`** (production):
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.yourdomain.com/api',
  enableDebug: false,
  logLevel: 'error'
};
```

**`.env` file** (for build-time variables):
```bash
# API Configuration
API_URL=http://localhost:5000/api
API_TIMEOUT=30000

# Feature Flags
FEATURE_ANALYTICS=true
FEATURE_DARK_MODE=true

# Third-party Services
GOOGLE_ANALYTICS_ID=UA-XXXXXXXXX-X
```

---

## ⚡ Performance Optimization

### VS Code Performance

```json
{
  // Disable features that slow down large projects
  "files.watcherExclude": {
    "**/.git/objects/**": true,
    "**/node_modules/**": true,
    "**/bin/**": true,
    "**/obj/**": true
  },
  "search.followSymlinks": false,
  "typescript.disableAutomaticTypeAcquisition": false,
  "extensions.autoUpdate": false,
  "workbench.enableExperiments": false,
  "telemetry.telemetryLevel": "off"
}
```

### Node.js Memory

```bash
# Increase Node.js memory for large Angular projects
export NODE_OPTIONS="--max-old-space-size=8192"

# Add to package.json scripts
"scripts": {
  "build": "node --max-old-space-size=8192 node_modules/@angular/cli/bin/ng build"
}
```

### .NET Build Performance

```xml
<!-- Directory.Build.props in solution root -->
<Project>
  <PropertyGroup>
    <!-- Speed up builds -->
    <RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>
    <DisableImplicitNuGetFallbackFolder>true</DisableImplicitNuGetFallbackFolder>
    
    <!-- Enable incremental builds -->
    <UseSharedCompilation>true</UseSharedCompilation>
    
    <!-- Parallel builds -->
    <BuildInParallel>true</BuildInParallel>
  </PropertyGroup>
</Project>
```

---

## 🎯 Keyboard Shortcuts

### VS Code Essentials

| Action | Windows | macOS |
|--------|---------|-------|
| Command Palette | `Ctrl+Shift+P` | `Cmd+Shift+P` |
| Quick Open | `Ctrl+P` | `Cmd+P` |
| Toggle Terminal | `Ctrl+` ` | `Cmd+` ` |
| Toggle Sidebar | `Ctrl+B` | `Cmd+B` |
| Find in Files | `Ctrl+Shift+F` | `Cmd+Shift+F` |
| Go to Definition | `F12` | `F12` |
| Peek Definition | `Alt+F12` | `Opt+F12` |
| Rename Symbol | `F2` | `F2` |
| Format Document | `Shift+Alt+F` | `Shift+Opt+F` |
| Multi-cursor | `Ctrl+Alt+↑/↓` | `Cmd+Opt+↑/↓` |
| Duplicate Line | `Shift+Alt+↓` | `Shift+Opt+↓` |
| Delete Line | `Ctrl+Shift+K` | `Cmd+Shift+K` |

---

## 📚 Related Resources

- **[D1: Common Errors](D1-common-errors.md)** — Troubleshooting guide
- **[A1-A5: Command References](A1-git-commands.md)** — CLI commands
- **[C1-C4: Configuration Templates](C1-docker-compose-templates.md)** — Boilerplate configs

---

**Pro Tip:** Invest time in learning your tools deeply. Keyboard shortcuts and proper configuration can save hours every week!
