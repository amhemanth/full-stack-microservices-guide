# Appendix A: Command Line Reference

## 🚀 Git Commands

| Command | Description | Example |
| :--- | :--- | :--- |
| `git init` | Initialize a new repository | `git init` |
| `git clone <url>` | Clone a repository | `git clone https://github.com/user/repo.git` |
| `git status` | Show working tree status | `git status` |
| `git add <file>` | Stage files for commit | `git add .` |
| `git commit -m "<msg>"` | Commit staged changes | `git commit -m "feat: add login"` |
| `git push` | Upload local branch commits | `git push origin main` |
| `git pull` | Fetch and integrate changes | `git pull` |
| `git branch` | List or create branches | `git branch feature/login` |
| `git checkout <branch>` | Switch branches | `git checkout main` |
| `git switch <branch>` | Switch branches (newer) | `git switch main` |
| `git merge <branch>` | Merge branch into current | `git merge feature/login` |
| `git rebase <branch>` | Rebase current on top of branch | `git rebase main` |
| `git log` | Show commit history | `git log --oneline` |
| `git stash` | Stash dirty changes | `git stash pop` |

## 💻 .NET CLI

| Command | Description | Example |
| :--- | :--- | :--- |
| `dotnet new <template>` | Create a new project | `dotnet new webapi -n MyApi` |
| `dotnet restore` | Restore dependencies | `dotnet restore` |
| `dotnet build` | Build the project | `dotnet build` |
| `dotnet run` | Run the project | `dotnet run` |
| `dotnet test` | Run unit tests | `dotnet test` |
| `dotnet publish` | Publish for deployment | `dotnet publish -c Release` |
| `dotnet ef migrations add` | Create EF Core migration | `dotnet ef migrations add InitialCreate` |
| `dotnet ef database update` | Apply EF Core migration | `dotnet ef database update` |
| `dotnet watch run` | Run with hot reload | `dotnet watch run` |

## 🐳 Docker CLI

| Command | Description | Example |
| :--- | :--- | :--- |
| `docker build -t <tag> .` | Build an image | `docker build -t myapp:v1 .` |
| `docker run -p <h>:<c>` | Run a container | `docker run -p 8080:80 myapp:v1` |
| `docker ps` | List running containers | `docker ps` |
| `docker stop <id>` | Stop a container | `docker stop a1b2c3d4` |
| `docker rm <id>` | Remove a container | `docker rm a1b2c3d4` |
| `docker images` | List images | `docker images` |
| `docker rmi <id>` | Remove an image | `docker rmi a1b2c3d4` |
| `docker compose up` | Start services | `docker compose up -d` |
| `docker compose down` | Stop services | `docker compose down` |

## 📦 NPM & Angular CLI

| Command | Description | Example |
| :--- | :--- | :--- |
| `npm install` | Install dependencies | `npm install` |
| `npm start` | Start dev server | `npm start` |
| `npm run build` | Build for production | `npm run build` |
| `ng new <name>` | Create Angular app | `ng new my-app` |
| `ng serve` | Serve Angular app | `ng serve` |
| `ng generate component` | Generate component | `ng g c components/header` |
| `ng generate service` | Generate service | `ng g s services/auth` |
