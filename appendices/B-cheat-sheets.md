# Appendix B: Developer Cheat Sheets

## 📝 Markdown Syntax

| Element | Syntax | Output |
| :--- | :--- | :--- |
| **Heading 1** | `# Heading 1` | <h1>Heading 1</h1> |
| **Heading 2** | `## Heading 2` | <h2>Heading 2</h2> |
| **Bold** | `**Bold**` | **Bold** |
| **Italic** | `*Italic*` | *Italic* |
| **Link** | `[Text](url)` | [Text](url) |
| **Image** | `![Alt](url)` | Image |
| **Code Block** | \`\`\`csharp ... \`\`\` | Code |
| **Inline Code** | \`Code\` | `Code` |
| **List** | `- Item` | <ul><li>Item</li></ul> |
| **Quote** | `> Quote` | <blockquote>Quote</blockquote> |

## 🌐 HTTP Status Codes

| Code | Status | Meaning |
| :--- | :--- | :--- |
| **200** | OK | Success |
| **201** | Created | Resource created successfully |
| **204** | No Content | Success, but no body returned |
| **301** | Moved Permanently | Resource has moved URL |
| **302** | Found | Temporary redirect |
| **400** | Bad Request | Invalid syntax or validation error |
| **401** | Unauthorized | Authentication required |
| **403** | Forbidden | Authenticated but not allowed |
| **404** | Not Found | Resource does not exist |
| **409** | Conflict | Resource state conflict (e.g., duplicate) |
| **500** | Internal Server Error | Generic server failure |
| **502** | Bad Gateway | Upstream server failed |
| **503** | Service Unavailable | Server overloaded or down |

## 🔍 Common Regex Patterns

| Pattern | Description |
| :--- | :--- |
| `^` | Start of string |
| `$` | End of string |
| `.` | Any character (except newline) |
| `*` | Zero or more |
| `+` | One or more |
| `?` | Zero or one |
| `\d` | Digit (0-9) |
| `\w` | Word character (a-z, A-Z, 0-9, _) |
| `\s` | Whitespace |
| `[abc]` | Character set (a, b, or c) |
| `(a|b)` | Group (a or b) |

## 🐳 Docker Commands

| Command | Description |
| :--- | :--- |
| `docker ps` | List running containers |
| `docker ps -a` | List all containers (including stopped) |
| `docker images` | List available images |
| `docker build -t <name> .` | Build an image from Dockerfile |
| `docker run -p 8080:80 <name>` | Run container, mapping port 8080 to 80 |
| `docker stop <id>` | Stop a running container |
| `docker rm <id>` | Remove a stopped container |
| `docker rmi <id>` | Remove an image |
| `docker logs <id>` | View container logs |
| `docker exec -it <id> sh` | Open a shell inside a running container |
| `docker-compose up -d` | Start services defined in docker-compose.yml |
| `docker-compose down` | Stop and remove services |

## 🌳 Git Workflow

| Command | Description |
| :--- | :--- |
| `git init` | Initialize a new repository |
| `git clone <url>` | Clone a remote repository |
| `git status` | Check the status of changes |
| `git add .` | Stage all changes |
| `git commit -m "msg"` | Commit staged changes |
| `git push origin <branch>` | Push changes to remote |
| `git pull origin <branch>` | Pull changes from remote |
| `git branch` | List branches |
| `git checkout -b <name>` | Create and switch to a new branch |
| `git merge <branch>` | Merge a branch into the current one |
| `git stash` | Temporarily save changes |
| `git stash pop` | Restore stashed changes |
| `git log --oneline` | View commit history compactly |

## 🚀 Kestrel Tuning (appsettings.json)

```json
{
  "Kestrel": {
    "Endpoints": {
      "Http": {
        "Url": "http://localhost:5000"
      },
      "Https": {
        "Url": "https://localhost:5001"
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxRequestBodySize": 10485760,
      "KeepAliveTimeout": "00:02:00"
    }
  }
}
```

## 🌐 Nginx Configuration (Reverse Proxy)

```nginx
server {
    listen 80;
    server_name example.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
| `^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$` | Simple Email Validation |

## 📐 SOLID Principles

| Initial | Principle | Description |
| :--- | :--- | :--- |
| **S** | **Single Responsibility** | A class should have one, and only one, reason to change. |
| **O** | **Open/Closed** | Entities should be open for extension, but closed for modification. |
| **L** | **Liskov Substitution** | Subtypes must be substitutable for their base types. |
| **I** | **Interface Segregation** | Clients should not be forced to depend on methods they do not use. |
| **D** | **Dependency Inversion** | Depend on abstractions, not on concretions. |
