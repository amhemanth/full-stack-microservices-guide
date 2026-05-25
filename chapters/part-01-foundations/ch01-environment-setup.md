# Chapter 1: Environment Setup

Navigation: [Next → Chapter 2: Web Fundamentals](./ch02-web-fundamentals.md)

```mermaid
graph LR
    A[Developer] -->|Uses| B[VS Code]
    A -->|Writes| C[Code]
    C -->|Tracked by| D[Git]
    C -->|Frontend| E[Node.js + Angular]
    C -->|Backend| F[.NET SDK]
    C -->|Services| G[Docker]
    E --> H[Browser]
    F --> I[API]
    G --> J[Database/Redis]
    
    style A fill:#FFD700
    style B fill:#007ACC
    style D fill:#F05032
    style E fill:#DD0031
    style F fill:#512BD4
    style G fill:#2496ED
```

**Time Estimate:** 3–4 hours  
**Difficulty:** 🟢 Beginner  
**Prerequisites:** None — This is where you start!

---

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Install and configure essential development tools (VS Code, Git, Docker, .NET SDK, Node.js)
2. ✅ Understand the purpose of each tool in the development workflow
3. ✅ Verify installations and troubleshoot common setup issues
4. ✅ Create a simple "Hello World" full-stack application
5. ✅ Understand how frontend and backend communicate
6. ✅ Set up VS Code with recommended extensions for productivity

---

## 📋 Prerequisites

- A computer running **Windows 10/11**, **macOS 11+**, or **Linux (Ubuntu 20.04+)**
- Administrator/sudo access for software installation
- Stable internet connection (for downloading tools and packages)
- At least **20 GB** of free disk space
- Willingness to learn and troubleshoot!

---

## 🛠️ Core Concepts

### Why Do We Need These Tools?

Modern web development is a multi-layered process. Each tool serves a specific purpose in the development ecosystem:

```mermaid
graph TD
    A[Developer Machine] --> B[Code Editor: VS Code]
    B --> C[Version Control: Git]
    B --> D[Frontend: Node.js + npm]
    B --> E[Backend: .NET SDK]
    B --> F[Containers: Docker]
    D --> G[Angular CLI]
    E --> H[.NET CLI]
    F --> I[SQL Server Container]
    F --> J[Redis Container]
```

| Tool | Purpose | What It Does |
|------|---------|--------------|
| **VS Code** | Code Editor | Where you write and debug code |
| **Git** | Version Control | Track changes, collaborate, deploy |
| **Docker** | Containerization | Run databases and services locally |
| **Node.js + npm** | JavaScript Runtime | Build Angular frontend applications |
| **.NET SDK** | Backend Framework | Build APIs and microservices |
| **Azure CLI** | Cloud Deployment | Deploy to Azure (optional for later) |

### The Development Workflow

Here's what a typical day looks like:

1. **Write Code** in VS Code (frontend in TypeScript/Angular, backend in C#/.NET)
2. **Save to Git** regularly to track changes
3. **Run Locally** using Node.js dev server (frontend) and .NET CLI (backend)
4. **Use Docker** to spin up databases and services
5. **Test** your changes in the browser
6. **Deploy** to the cloud when ready

---

## 💻 Installation Guide

### 1️⃣ Visual Studio Code

**VS Code** is a free, powerful code editor with excellent support for web development.

#### Installation Steps

**Windows:**
```cmd
:: Download installer from https://code.visualstudio.com/
:: Run VSCodeUserSetup-x64-<version>.exe
:: Follow the installation wizard
```

**macOS:**
```bash
# Download from https://code.visualstudio.com/
# Or install via Homebrew:
brew install --cask visual-studio-code
```

**Linux (Ubuntu/Debian):**
```bash
# Add Microsoft GPG key and repository
wget -qO- https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor > packages.microsoft.gpg
sudo install -o root -g root -m 644 packages.microsoft.gpg /usr/share/keyrings/
sudo sh -c 'echo "deb [arch=amd64 signed-by=/usr/share/keyrings/packages.microsoft.gpg] https://packages.microsoft.com/repos/code stable main" > /etc/apt/sources.list.d/vscode.list'

# Install VS Code
sudo apt update
sudo apt install code
```

#### Verification
```bash
code --version
```

Expected output (version numbers may vary):
```
1.95.0
97dec172d3256f8ca4bfb2143f3f76b503ca0534
x64
```

#### Essential Extensions

Install these extensions for an optimal experience:

```bash
# C# and .NET Development
code --install-extension ms-dotnettools.csharp
code --install-extension ms-dotnettools.csdevkit

# Angular Development
code --install-extension angular.ng-template

# Docker
code --install-extension ms-azuretools.vscode-docker

# Git
code --install-extension eamodio.gitlens

# General Productivity
code --install-extension esbenp.prettier-vscode
code --install-extension dbaeumer.vscode-eslint
code --install-extension ms-vscode.powershell
```

---

### 2️⃣ Git (Version Control)

**Git** tracks changes to your code, enables collaboration, and is essential for deployment.

#### Installation Steps

**Windows:**
```cmd
:: Download Git for Windows from https://git-scm.com/download/win
:: Run the installer
:: Keep default settings (recommended)
```

**macOS:**
```bash
# Install via Homebrew
brew install git

# Or download from https://git-scm.com/download/mac
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install git
```

#### Initial Configuration

Set your identity (used in commits):
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Set default branch name to 'main'
git config --global init.defaultBranch main

# Enable colored output
git config --global color.ui auto
```

#### Verification
```bash
git --version
git config --list
```

Expected output:
```
git version 2.42.0
user.name=Your Name
user.email=your.email@example.com
init.defaultbranch=main
color.ui=auto
```

---

### 3️⃣ Docker (Containerization Platform)

**Docker** lets you run databases and services in isolated containers without complex installations.

#### Installation Steps

**Windows:**
- Download **Docker Desktop for Windows** from https://www.docker.com/products/docker-desktop
- Run the installer
- Enable WSL 2 backend (recommended for better performance)
- Restart your computer

**macOS:**
- Download **Docker Desktop for Mac** from https://www.docker.com/products/docker-desktop
- Drag Docker.app to Applications folder
- Open Docker Desktop from Applications

**Linux (Ubuntu):**
```bash
# Remove old versions
sudo apt remove docker docker-engine docker.io containerd runc

# Install prerequisites
sudo apt update
sudo apt install ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Add your user to docker group (to run without sudo)
sudo usermod -aG docker $USER
newgrp docker
```

#### Verification
```bash
docker --version
docker compose version
docker run hello-world
```

Expected output:
```
Docker version 24.0.7, build afdd53b
Docker Compose version v2.23.0
Hello from Docker!
...
```

---

### 4️⃣ Node.js and npm (Frontend Tooling)

**Node.js** is a JavaScript runtime required for Angular development. **npm** (Node Package Manager) comes bundled with Node.js.

#### Installation Steps

**Windows:**
- Download the **LTS version** from https://nodejs.org/
- Run the installer (`.msi` file)
- Keep default settings

**macOS:**
```bash
# Install via Homebrew
brew install node@20

# Or download from https://nodejs.org/
```

**Linux (Ubuntu/Debian):**
```bash
# Install Node.js 20.x LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

#### Verification
```bash
node --version
npm --version
```

Expected output (version numbers may vary):
```
v20.10.0
10.2.3
```

#### Install Angular CLI Globally

The **Angular CLI** is a command-line tool for creating and managing Angular projects:

```bash
npm install -g @angular/cli
```

Verification:
```bash
ng version
```

---

### 5️⃣ .NET SDK (Backend Framework)

The **.NET SDK** allows you to build, run, and publish .NET applications.

#### Installation Steps

**Windows:**
- Download **.NET 8 SDK** from https://dotnet.microsoft.com/download/dotnet/8.0
- Run the installer
- Restart your terminal

**macOS:**
```bash
# Install via Homebrew
brew install dotnet-sdk

# Or download from https://dotnet.microsoft.com/download/dotnet/8.0
```

**Linux (Ubuntu 22.04):**
```bash
# Add Microsoft package repository
wget https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
sudo dpkg -i packages-microsoft-prod.deb
rm packages-microsoft-prod.deb

# Install .NET SDK
sudo apt update
sudo apt install -y dotnet-sdk-8.0
```

#### Verification
```bash
dotnet --version
dotnet --list-sdks
```

Expected output:
```
8.0.100
8.0.100 [C:\Program Files\dotnet\sdk]
```

---

### 6️⃣ Azure CLI (Optional — For Cloud Deployment)

The **Azure CLI** is used for deploying applications to Azure. You can skip this for now and install it later when you reach the cloud chapters.

#### Installation Steps

**Windows:**
```cmd
:: Download installer from https://aka.ms/installazurecliwindows
:: Run MSI installer
```

**macOS:**
```bash
brew install azure-cli
```

**Linux (Ubuntu/Debian):**
```bash
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
```

#### Verification
```bash
az --version
```

---

## 🧪 Lab: Hello World Full-Stack Application

Now let's verify everything works by creating a simple full-stack app!

### Part 1: Create the Backend (.NET API)

1. **Create a new .NET Web API project:**

```bash
# Create a folder for the project
mkdir hello-world-app
cd hello-world-app

# Create a new .NET minimal API
dotnet new webapi -n Backend -minimal
cd Backend
```

2. **Run the API:**

```bash
dotnet run
```

Expected output:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
```

3. **Test the API:**

Open your browser and navigate to:
```
http://localhost:5000/weatherforecast
```

You should see JSON data with weather forecasts!

4. **Stop the server** (Ctrl+C in terminal).

---

### Part 2: Create the Frontend (Angular)

1. **Open a new terminal** (keep the Backend folder structure).

```bash
# Go back to the root folder
cd ..

# Create a new Angular application
ng new Frontend --routing --style=css
```

Answer the prompts:
- Would you like to add Angular routing? **Yes**
- Which stylesheet format would you like to use? **CSS**

2. **Navigate to the Angular app and run it:**

```bash
cd Frontend
ng serve --open
```

Your browser should automatically open at `http://localhost:4200` showing the Angular welcome page!

---

### Part 3: Connect Frontend to Backend

1. **Modify the backend to allow CORS** (Cross-Origin Resource Sharing):

Open `Backend/Program.cs` and add CORS configuration:

```csharp
var builder = WebApplication.CreateBuilder(args);

// Add CORS policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Enable CORS
app.UseCors("AllowAngularApp");

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast = Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast")
.WithOpenApi();

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
```

2. **Create a service in Angular to fetch data:**

```bash
# Inside the Frontend folder
ng generate service weather
```

3. **Edit `Frontend/src/app/weather.service.ts`:**

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string;
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private apiUrl = 'http://localhost:5000/weatherforecast';

  constructor(private http: HttpClient) { }

  getWeather(): Observable<WeatherForecast[]> {
    return this.http.get<WeatherForecast[]>(this.apiUrl);
  }
}
```

4. **Update `Frontend/src/app/app.component.ts`:**

```typescript
import { Component, OnInit } from '@angular/core';
import { WeatherService, WeatherForecast } from './weather.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Hello World Full-Stack App';
  weatherData: WeatherForecast[] = [];
  loading = true;
  error = '';

  constructor(private weatherService: WeatherService) { }

  ngOnInit() {
    this.weatherService.getWeather().subscribe({
      next: (data) => {
        this.weatherData = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to fetch weather data';
        this.loading = false;
        console.error(err);
      }
    });
  }
}
```

5. **Update `Frontend/src/app/app.component.html`:**

```html
<div style="text-align: center; padding: 40px;">
  <h1>{{ title }}</h1>
  
  <div *ngIf="loading">
    <p>Loading weather data...</p>
  </div>
  
  <div *ngIf="error">
    <p style="color: red;">{{ error }}</p>
  </div>
  
  <div *ngIf="!loading && !error">
    <h2>Weather Forecast</h2>
    <table style="margin: 0 auto; border-collapse: collapse;">
      <thead>
        <tr>
          <th style="border: 1px solid #ddd; padding: 8px;">Date</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Temp (C)</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Temp (F)</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Summary</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let weather of weatherData">
          <td style="border: 1px solid #ddd; padding: 8px;">{{ weather.date }}</td>
          <td style="border: 1px solid #ddd; padding: 8px;">{{ weather.temperatureC }}°</td>
          <td style="border: 1px solid #ddd; padding: 8px;">{{ weather.temperatureF }}°</td>
          <td style="border: 1px solid #ddd; padding: 8px;">{{ weather.summary }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

6. **Enable HttpClient in `Frontend/src/app/app.module.ts`:**

```typescript
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app.component';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule  // Add this
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

7. **Run both applications:**

Terminal 1 (Backend):
```bash
cd Backend
dotnet run
```

Terminal 2 (Frontend):
```bash
cd Frontend
ng serve
```

Navigate to `http://localhost:4200` — you should see the weather data fetched from your .NET API!

---

## 🎯 Lab Solution

### Folder Structure

```
hello-world-app/
├── Backend/
│   ├── Program.cs
│   ├── Backend.csproj
│   └── ...
└── Frontend/
    ├── src/
    │   ├── app/
    │   │   ├── app.component.ts
    │   │   ├── app.component.html
    │   │   ├── weather.service.ts
    │   │   └── app.module.ts
    ├── angular.json
    └── package.json
```

### How It Works

```mermaid
sequenceDiagram
    participant Browser
    participant Angular
    participant .NET_API
    
    Browser->>Angular: Load http://localhost:4200
    Angular->>Angular: Initialize component
    Angular->>Angular: Call weather.service.getWeather()
    Angular->>>.NET_API: HTTP GET /weatherforecast
    .NET_API->>>.NET_API: Generate forecast data
    .NET_API-->>Angular: JSON response
    Angular-->>Browser: Render data in table
```

---

## 📝 Interview Prep

### Q1: What is the difference between Node.js and .NET?
**Answer:** Node.js is a JavaScript runtime used for frontend tooling (Angular CLI, npm) and can also build backend APIs. .NET is a framework for building backend APIs and microservices using C#. In this book, we use Node.js for Angular frontend development and .NET for backend microservices.

### Q2: Why do we need Docker for local development?
**Answer:** Docker allows us to run databases (SQL Server, Redis) and other services in isolated containers without installing them directly on our machine. This ensures consistency across development environments and makes setup easier.

### Q3: What is CORS and why did we configure it?
**Answer:** CORS (Cross-Origin Resource Sharing) is a browser security mechanism. By default, browsers block requests from one origin (e.g., `http://localhost:4200`) to another (e.g., `http://localhost:5000`). We configure CORS in the .NET API to explicitly allow the Angular app to make requests.

### Q4: Explain the request flow from the browser to the API.
**Answer:** 
1. User opens browser at `http://localhost:4200` (Angular app)
2. Angular component initializes and calls `weatherService.getWeather()`
3. The service makes an HTTP GET request to `http://localhost:5000/weatherforecast`
4. The .NET API receives the request, generates data, and returns JSON
5. Angular receives the response and updates the component state
6. The component template re-renders with the new data

### Q5: What is the purpose of the Angular CLI?
**Answer:** The Angular CLI (`ng` command) is a powerful tool for scaffolding, developing, testing, and building Angular applications. Commands like `ng new`, `ng serve`, `ng generate`, and `ng build` streamline development workflow.

---

## 🤔 Fun Conceptual Questions

### Q6: What happens when you run `ng serve` on two terminals with the same project?

**The Problem:**
```bash
# Terminal 1
cd Frontend
ng serve   # Starts on port 4200

# Terminal 2 (same project)
cd Frontend
ng serve   # What happens? 🤔
```

**Answer:** The second `ng serve` will **fail** with an error:

```
Port 4200 is already in use.
Would you like to use a different port? (Y/n)
```

**Why?** Only one process can listen on a port at a time!

**Visual Explanation:**
```
┌─────────────────────────────────────┐
│       Operating System              │
│                                     │
│  Port 4200                          │
│  ├─ Occupied by: ng serve (PID 1234)│
│  └─ Status: LISTENING               │
│                                     │
│  Port 4201                          │
│  └─ Available ✅                    │
└─────────────────────────────────────┘

Second ng serve tries port 4200 → BLOCKED! ❌
```

**Solution:**
```bash
# Run on different port
ng serve --port 4201
```

---

### Q7: If I install VS Code extensions, can my teammate see them in Git?

**Answer:** **No!** VS Code extensions are installed **per user**, not per project.

**Why This Matters:**
```
My Computer
├── VS Code Installation
│   └── Extensions (installed globally)
│       ├── Angular Language Service
│       ├── ESLint
│       └── Prettier
└── Project Folder
    ├── src/
    ├── package.json  ← Git tracks this ✅
    └── .vscode/
        └── extensions.json  ← Recommendations only

Teammate's Computer
├── VS Code Installation
│   └── Extensions (different from mine!)
└── Project Folder (cloned from Git)
    ├── src/
    └── package.json
```

**Best Practice:** Create `.vscode/extensions.json` to **recommend** extensions:

```json
{
  "recommendations": [
    "angular.ng-template",
    "ms-dotnettools.csharp",
    "dbaeumer.vscode-eslint"
  ]
}
```

VS Code will prompt: "This workspace recommends extensions. Would you like to install them?"

---

### Q8: Why do we need both `package.json` (npm) and `*.csproj` (.NET)? Aren't they doing the same thing?

**Answer:** They're similar but for **different ecosystems**!

**Analogy:** Think of them as shopping lists for different stores:
- `package.json` → JavaScript/TypeScript dependencies (npm registry)
- `*.csproj` → C#/.NET dependencies (NuGet registry)

**Visual Comparison:**
```
Frontend Project (Angular)
├── package.json  ← "Shopping list" for JavaScript
│   {
│     "dependencies": {
│       "rxjs": "^7.8.0",        ← npm registry
│       "@angular/core": "^17.0.0"
│     }
│   }
└── node_modules/  ← Installed packages

Backend Project (.NET)
├── Backend.csproj  ← "Shopping list" for .NET
│   <ItemGroup>
│     <PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />  ← NuGet
│   </ItemGroup>
└── obj/  ← Intermediate files
```

**Key Differences:**
| Feature | package.json | *.csproj |
|---------|--------------|----------|
| **Ecosystem** | JavaScript/Node.js | .NET/C# |
| **Package Manager** | npm / yarn / pnpm | NuGet |
| **Install Command** | `npm install` | `dotnet restore` |
| **Dependencies Location** | `node_modules/` | NuGet cache (global) |

---

### Q9: What happens if I delete `node_modules/` or `bin/obj/` folders?

**The Experiment:**
```bash
# Frontend
rm -rf node_modules/
ng serve  # ❌ Error: Cannot find module '@angular/core'

# Backend
rm -rf bin/ obj/
dotnet run  # ✅ Works! Rebuilds automatically
```

**Why Different Behaviors?**

**Frontend (`node_modules/`):**
- Contains **actual package code** (entire library source)
- Deleting it = deleting dependencies
- Must run `npm install` to restore

**Backend (`bin/obj/`):**
- `bin/` → Compiled output (DLLs)
- `obj/` → Intermediate build files
- Deleting them = deleting **build artifacts**, not source
- `dotnet run` automatically rebuilds

**Visual:**
```
Frontend Dependencies
package.json → npm install → Downloads to node_modules/
                              ├── rxjs/
                              │   ├── dist/
                              │   └── package.json
                              └── @angular/core/
                                  ├── index.d.ts
                                  └── (entire library!)

Backend Dependencies
Backend.csproj → dotnet restore → Downloads to NuGet cache (C:\Users\.nuget)
                                  NOT in project folder!
              → dotnet build → Creates bin/obj (deletable, regenerated)
```

**Pro Tip:** Always commit `package.json` and `*.csproj` to Git, never commit `node_modules/`, `bin/`, or `obj/`.

---

### Q10: Can I run the same .NET project on Windows and macOS without changes?

**Answer:** **Yes!** This is the power of **.NET Core** (now just ".NET").

**Historical Context:**
```
Old .NET Framework (pre-2016)
└── Windows only ❌

Modern .NET (Core/.NET 5+)
├── Windows ✅
├── macOS ✅
└── Linux ✅
```

**How It Works:**
```mermaid
graph TD
    A[C# Source Code] --> B[Roslyn Compiler]
    B --> C[IL - Intermediate Language]
    C --> D{Runtime Platform}
    D -->|Windows| E[JIT → x86-64 Machine Code]
    D -->|macOS| F[JIT → ARM64/x86-64 Code]
    D -->|Linux| G[JIT → x86-64 Machine Code]
```

**Example:**
```bash
# Develop on macOS
dotnet new webapi -n MyApi
dotnet run  # Works! ✅

# Push to Git
git push

# Teammate clones on Windows
git clone <repo>
dotnet run  # Works! ✅ (same code, different OS)

# Deploy to Linux Azure App Service
az webapp up  # Works! ✅
```

**The Magic:** 
1. Compiled to IL (platform-independent bytecode)
2. JIT compiler generates native code **at runtime** for each OS
3. .NET runtime abstracts OS differences (file paths, networking, etc.)

---

### Q11: Why does Docker need so much disk space (20+ GB)?

**Answer:** Docker stores **images** and **containers**, which add up quickly!

**Disk Usage Breakdown:**
```bash
# Check Docker disk usage
docker system df

Output:
TYPE            TOTAL    ACTIVE    SIZE      RECLAIMABLE
Images          15       5         8.5GB     5.2GB (61%)
Containers      12       3         2.1GB     1.8GB (85%)
Local Volumes   3        1         1.2GB     800MB (66%)
Build Cache     0        0         0B        0B
──────────────────────────────────────────────────────
TOTAL: 11.8 GB
```

**Why So Large?**

**1. Base Images are Layered:**
```
SQL Server Image (1.5 GB)
├── Layer 1: Ubuntu 22.04 (200 MB)
├── Layer 2: .NET Runtime (150 MB)
├── Layer 3: SQL Server binaries (1 GB)
└── Layer 4: Configuration files (150 MB)

Redis Image (100 MB)
├── Layer 1: Alpine Linux (5 MB)  ← Shared with other Alpine images
└── Layer 2: Redis binaries (95 MB)
```

**2. Containers Store State:**
- Database data
- Logs
- Temporary files

**Clean Up Space:**
```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune -a

# Remove everything (DANGEROUS!)
docker system prune -a --volumes  # Deletes ALL data!

# Smart cleanup (keep last 24 hours)
docker image prune -a --filter "until=24h"
```

**Pro Tip:** Docker uses **layers** efficiently. If two images use `ubuntu:22.04`, it's stored only once!

```
Efficient Storage:
├── ubuntu:22.04 (200 MB) ← Shared layer
├── my-app:v1 → Uses ubuntu:22.04 + app (50 MB)
└── my-api:v1 → Uses ubuntu:22.04 + api (30 MB)

Total: 200 + 50 + 30 = 280 MB (not 200 + 200 + 200!)
```

---

## 🌟 STAR Interview Story Template

**Situation:** "At my previous role / During my learning project, I needed to set up a development environment for a full-stack application using Angular and .NET."

**Task:** "My goal was to ensure all team members / I could run the application locally without environment-specific issues."

**Action:** "I created a comprehensive setup guide covering VS Code, Git, Docker, Node.js, and .NET SDK installation for Windows, macOS, and Linux. I also configured Docker Compose to run SQL Server and Redis containers, ensuring database consistency. I set up CORS properly to allow local frontend-backend communication and documented common troubleshooting steps."

**Result:** "The setup time for new developers decreased from 2 days to 2 hours. All team members could run the full stack locally without issues, and we avoided environment-specific bugs that had previously caused delays."

---

## ⚠️ Common Errors & Troubleshooting

### Error 1: "command not found" or "not recognized as an internal command"

**Symptom:** After installing a tool, the command isn't recognized in terminal.

**Cause:** Tool not added to system PATH or terminal not restarted.

**Solution:**
```bash
# Windows - Restart PowerShell/CMD
# Or logout and login

# macOS/Linux - Reload shell profile
source ~/.bashrc  # or ~/.zshrc
```

If still not working, manually add to PATH:
- **Windows:** System Properties → Environment Variables → Path → Add installation directory
- **macOS/Linux:** Add to `~/.bashrc` or `~/.zshrc`:
  ```bash
  export PATH="$PATH:/path/to/tool"
  ```

---

### Error 2: Docker daemon not running

**Error Message:**
```
Cannot connect to the Docker daemon at unix:///var/run/docker.sock
```

**Solution:**
- **Windows/macOS:** Open Docker Desktop application
- **Linux:** Start Docker service
  ```bash
  sudo systemctl start docker
  sudo systemctl enable docker  # Start on boot
  ```

---

### Error 3: Port already in use

**Error Message:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**

**Windows:**
```powershell
# Find process using port
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <process_id> /F
```

**macOS/Linux:**
```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

**Or change the port:**
```bash
# For .NET
dotnet run --urls="http://localhost:5001"

# For Angular
ng serve --port 4201
```

---

### Error 4: EACCES permission denied (npm)

**Error Message:**
```
EACCES: permission denied, access '/usr/local/lib/node_modules'
```

**Solution (macOS/Linux):**
```bash
# Option 1: Fix npm permissions (recommended)
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH
source ~/.profile

# Option 2: Use nvm (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
```

**Solution (Windows):**
- Run PowerShell or CMD as Administrator

---

### Error 5: SSL/TLS certificate errors

**Error Message:**
```
unable to get local issuer certificate
```

**Solution:**
```bash
# Temporary fix (not recommended for production)
npm config set strict-ssl false

# Better: Install/update certificates
# Windows: Update via Windows Update
# macOS: Update via Keychain Access
# Linux: sudo apt update && sudo apt install ca-certificates
```

---

### Error 6: .NET SDK not found after installation

**Symptom:** `dotnet --version` returns error or command not found.

**Solution:**
```bash
# Verify installation
where dotnet      # Windows
which dotnet      # macOS/Linux

# If not found, reinstall with correct installer
# Make sure to download SDK, not just Runtime

# Check all installed SDKs
dotnet --list-sdks
```

---

### Error 7: Angular CLI installation fails

**Error Message:**
```
npm ERR! Maximum call stack size exceeded
```

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Reinstall Angular CLI
npm uninstall -g @angular/cli
npm install -g @angular/cli

# If still fails, increase memory
export NODE_OPTIONS="--max-old-space-size=8192"
npm install -g @angular/cli
```

---

### Error 8: Git authentication fails

**Error Message:**
```
remote: Support for password authentication was removed
```

**Solution:**

**Option 1: Use Personal Access Token (PAT)**
```bash
# Generate PAT on GitHub: Settings → Developer settings → Personal access tokens
# Use PAT as password when prompted
```

**Option 2: Use SSH keys**
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# Add to ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Add public key to GitHub
cat ~/.ssh/id_ed25519.pub  # Copy this to GitHub → Settings → SSH Keys

# Test connection
ssh -T git@github.com
```

---

### Error 9: Docker "no space left on device"

**Error Message:**
```
Error: no space left on device
```

**Solution:**
```bash
# Remove unused containers, images, volumes
docker system prune -a --volumes

# Check disk usage
docker system df

# Remove specific items
docker container prune  # Remove stopped containers
docker image prune -a   # Remove unused images
docker volume prune     # Remove unused volumes
```

---

### Error 10: VS Code extensions not working

**Symptom:** Extensions installed but not functioning.

**Solution:**
1. **Reload Window:** Ctrl+Shift+P → "Developer: Reload Window"
2. **Check extension host:**
   - View → Output → Select "Extension Host"
   - Look for errors
3. **Reinstall extension:**
   - Uninstall → Restart VS Code → Reinstall
4. **Clear extension cache:**
   ```bash
   # Windows
   rmdir /s "%USERPROFILE%\.vscode\extensions"
   
   # macOS/Linux
   rm -rf ~/.vscode/extensions
   ```

---

## 🔧 Verification Checklist

Before proceeding to Chapter 2, verify everything works:

- [ ] VS Code opens and can edit files
- [ ] `code --version` shows version number
- [ ] `git --version` shows version number
- [ ] `docker --version` shows version number
- [ ] `docker ps` runs without errors
- [ ] `node --version` shows v20.x.x
- [ ] `npm --version` shows version number
- [ ] `ng version` shows Angular CLI version
- [ ] `dotnet --version` shows 8.x.x
- [ ] Backend API runs on http://localhost:5000
- [ ] Frontend runs on http://localhost:4200
- [ ] Frontend successfully fetches data from backend
- [ ] No CORS errors in browser console

**If all items are checked ✅, you're ready for Chapter 2!**

---

## 🎯 Low-Level Understanding

### What Happens When You Run `dotnet run`?

1. **Compilation:**
   ```
   Source Code (.cs files) → Roslyn Compiler → IL (Intermediate Language) → DLLs
   ```

2. **JIT Compilation:**
   ```
   IL Code → JIT Compiler → Native Machine Code → CPU Execution
   ```

3. **Process Startup:**
   - CLR (Common Language Runtime) loads
   - App dependencies resolved
   - Kestrel web server starts
   - HTTP listener binds to port 5000
   - Application ready to receive requests

#### Deep Dive: Project File Structure

When you run `dotnet run`, here's what happens behind the scenes:

```
hello-world-app/Backend/
├── Backend.csproj         ← Project metadata and dependencies
├── Program.cs             ← Entry point
├── obj/                   ← Intermediate compilation artifacts
│   ├── Debug/             ← Debug build output
│   │   └── net8.0/
│   │       ├── Backend.dll        ← Compiled assembly
│   │       └── Backend.pdb        ← Debug symbols
│   └── project.assets.json        ← NuGet dependency graph
├── bin/                   ← Final build output
│   ├── Debug/
│   │   └── net8.0/
│   │       ├── Backend.dll
│   │       ├── Backend.exe        ← Executable (Windows)
│   │       └── appsettings.json   ← Configuration
│   └── Release/           ← Optimized production build
└── .gitignore             ← Excludes bin/ and obj/
```

**Why These Folders?**

| Folder | Purpose | Keep in Git? |
|--------|---------|-------------|
| `obj/` | Intermediate build files | ❌ No |
| `bin/` | Compiled output (DLLs, EXEs) | ❌ No |
| `src/` / `Program.cs` | Source code | ✅ Yes |
| `.csproj` | Project configuration | ✅ Yes |

**Key Point:** Deleting `bin/` and `obj/` is **100% safe**. They regenerate automatically.

### What Happens When You Run `ng serve`?

1. **Webpack Dev Server Starts:**
   ```
   TypeScript → Compiler → JavaScript
   SCSS/CSS → Preprocessor → CSS
   HTML → Template Compiler → JavaScript
   ```

2. **Bundle Creation:**
   ```
   main.ts (entry point)
   → Imports all modules/components
   → Webpack bundles into main.js
   → Served at http://localhost:4200
   ```

3. **Hot Module Replacement (HMR):**
   - File watcher detects changes
   - Only changed modules recompiled
   - Browser receives update via WebSocket
   - Page updates without full reload

#### Deep Dive: Angular Project Structure

```
hello-world-app/Frontend/
├── angular.json           ← Angular CLI configuration
├── package.json           ← NPM dependencies
├── package-lock.json      ← Exact versions (commit to Git!)
├── tsconfig.json          ← TypeScript configuration
├── src/
│   ├── main.ts            ← Entry point (bootstraps AppModule)
│   ├── styles.css         ← Global styles
│   └── app/
│       ├── app.module.ts  ← Root module
│       ├── app.component.ts
│       └── ...
├── node_modules/          ← Installed dependencies (11,000+ files!)
└── dist/                  ← Compiled output (when you run `ng build`)
```

**Bootstrap Sequence:**
```
Browser loads index.html
    ↓
<script src="runtime.js"></script>  ← Webpack runtime
<script src="polyfills.js"></script> ← Browser compatibility
<script src="main.js"></script>      ← Application code
    ↓
main.ts executes
    ↓
platformBrowserDynamic().bootstrapModule(AppModule)
    ↓
AppModule initializes
    ↓
AppComponent renders in <app-root></app-root>
    ↓
Application visible in browser!
```

### How Does Frontend Connect to Backend?

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Angular (localhost:4200)
    participant N as .NET API (localhost:5000)
    
    B->>A: Load http://localhost:4200
    A->>A: Angular bootstraps
    A->>A: WeatherService.getWeather() called
    A->>N: HTTP OPTIONS /weatherforecast (CORS preflight)
    Note over N: Server checks if localhost:4200 is allowed
    N->>A: 200 OK with Access-Control-Allow-Origin header
    A->>N: HTTP GET /weatherforecast (actual request)
    N->>N: Generate weather data
    N->>A: 200 OK + JSON array
    A->>A: Update component state
    A->>B: Re-render HTML with weather table
```

**Detailed Request/Response:**

```http
# Browser sends (CORS Preflight):
OPTIONS /weatherforecast HTTP/1.1
Host: localhost:5000
Origin: http://localhost:4200
Access-Control-Request-Method: GET
Access-Control-Request-Headers: Content-Type

# Server responds:
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:4200
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 3600

# Browser sends actual request:
GET /weatherforecast HTTP/1.1
Host: localhost:5000
Origin: http://localhost:4200
Content-Type: application/json

# Server responds with data:
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:4200
Content-Type: application/json

[
  { "date": "2024-01-15", "temperatureC": 10, "temperatureF": 50, "summary": "Cool" },
  ...
]
```

**Key Concepts:**
- **Same-origin policy:** Browser blocks requests between different origins (localhost:4200 → localhost:5000) by default
- **CORS (Cross-Origin Resource Sharing):** Backend explicitly allows frontend origin to access resources
- **Preflight request:** For certain requests, browser sends OPTIONS first to check permissions (prevents unwanted requests)
- **JSON serialization:** C# `WeatherForecast` object → JSON string → TypeScript `WeatherForecast` interface

### Performance Consideration: Network Waterfall

When you navigate to `http://localhost:4200`:

```
Timeline (milliseconds):
0ms    ┬─ Browser requests index.html
       │
10ms   ├─ Server sends index.html
       │  └─ Browser parses HTML, finds <script> tags
15ms   ├─ Browser downloads runtime.js (100 KB)
40ms   ├─ Browser downloads polyfills.js (50 KB)
60ms   ├─ Browser downloads main.js (500 KB) ← Your application code
       │
80ms   ├─ JavaScript execution starts
       │  ├─ Bootstrap AppModule
       │  ├─ Create component instances
       │  └─ Call ngOnInit() hooks
       │
90ms   ├─ WeatherService.getWeather() makes HTTP request
       │
100ms  ├─ Browser sends CORS preflight OPTIONS request
       │
105ms  ├─ Backend responds to OPTIONS (5ms round trip)
       │
110ms  ├─ Browser sends actual GET request
       │
115ms  ├─ Backend responds with JSON data (5ms processing)
       │
120ms  ├─ Angular receives data
       │  └─ Runs change detection
       │  └─ Updates DOM
       │
125ms  └─ User sees rendered weather table

TOTAL TIME: 125ms (good!) vs 1000ms+ (bad)
```

**Optimization Tips:**
1. **Bundle size:** Use `ng build --configuration production` to reduce main.js
2. **Lazy loading:** Load feature modules only when needed
3. **Preloading:** Preload likely routes in background
4. **Caching:** Use HTTP caching headers to avoid re-downloading
5. **CDN:** Serve frontend from CDN for global users

---

## 📚 Summary

In this chapter, you:

- ✅ Installed and configured VS Code, Git, Docker, Node.js, and .NET SDK
- ✅ Understood the role of each tool in modern web development
- ✅ Created a "Hello World" full-stack application
- ✅ Connected an Angular frontend to a .NET backend API
- ✅ Learned about CORS and cross-origin requests
- ✅ Practiced using the .NET CLI and Angular CLI
- ✅ Troubleshot common installation and configuration errors
- ✅ Understood low-level execution of .NET and Angular applications

---

## 🧪 Hands-On Lab: Practice What You Learned

**Lab 01: The Modern Development Environment**

Now that your environment is set up, dive into the tools that power modern development. This lab suite covers everything from Git internals to Docker and automation.

📂 **Location:** [labs/lab-01-environment-setup](../../labs/lab-01-environment-setup/README.md)

**Exercises:**
*   **🟢 Basic:**
    *   **[Ex 1.1: Git Under the Hood](../../labs/lab-01-environment-setup/ex-01-git-under-the-hood/README.md)** - Use plumbing commands to understand blobs and trees.
    *   **[Ex 1.2: VS Code Power User](../../labs/lab-01-environment-setup/ex-02-vscode-power-user/README.md)** - Configure settings and keybindings for max efficiency.
*   **🟡 Intermediate:**
    *   **[Ex 1.3: Merge vs. Rebase](../../labs/lab-01-environment-setup/ex-03-merge-vs-rebase/README.md)** - Resolve conflicts using both strategies.
    *   **[Ex 1.4: Docker Hello World](../../labs/lab-01-environment-setup/ex-04-docker-hello-world/README.md)** - Containerize a static site.
*   **🟠 Advanced:**
    *   **[Ex 1.5: Scaffold the Monolith](../../labs/lab-01-environment-setup/ex-05-scaffold-the-monolith/README.md)** - Set up the full solution structure.
    *   **[Ex 1.6: Shell Scripting Automation](../../labs/lab-01-environment-setup/ex-06-shell-scripting-automation/README.md)** - Write scripts to check environment health.
*   **🔴 Expert:**
    *   **[Ex 1.7: Dotfiles & DevContainers](../../labs/lab-01-environment-setup/ex-07-dotfiles-devcontainers/README.md)** - Standardize the dev environment.
    *   **[Ex 1.8: Git Hooks](../../labs/lab-01-environment-setup/ex-08-git-hooks/README.md)** - Enforce linting before commits.

**Time:** 1-2 hours (Basic)  
**Difficulty:** 🟢 Beginner to 🔴 Expert

**Why This Lab?**
This lab verifies your development environment is working correctly and teaches you the basics of full-stack communication. It's the foundation for all future labs!

---

## ➡️ Next Steps

In **Chapter 2: Web Fundamentals**, you'll dive deep into:

- How HTTP/HTTPS works under the hood
- The complete request/response lifecycle
- DNS resolution and network protocols
- Status codes, headers, and cookies
- Building a request inspector tool to visualize HTTP traffic

**Continue to:** [Chapter 2 →](ch02-web-fundamentals.md)

---

**Chapter 1 Complete!** 🎉

Track your progress in your [Learning Journal](../../labs/my-journal-template.md).

---

## 🧠 Interesting Questions
[Read Chapter 01 Interesting Questions](../../interesting-questions/ch01-interesting.md)

## 🎤 Interview Prep
[Read Chapter 01 Interview Questions](../../interviews/ch01-interviews.md)



## 💻 Coding Drills
[Start Chapter 01 Coding Drills](../../coding-drills/ch01-coding-drills.md)
