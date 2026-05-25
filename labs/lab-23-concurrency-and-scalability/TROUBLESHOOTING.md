# 🔧 Troubleshooting Guide: Concurrency And Scalability

## ❓ Common Issues

### 1. Build Fails with "Error X"
**Symptoms:**
- Terminal shows `Error: ...`
- The build process exits with code 1.

**Potential Fixes:**
1. Run `npm install` or `dotnet restore` again to ensure dependencies are fresh.
2. Check if you have the correct version of Node/Dotnet installed (`node -v`, `dotnet --version`).

### 2. Application Starts but Endpoint Returns 404
**Symptoms:**
- Browser shows "Cannot GET /api/..."
- Postman returns 404 Not Found.

**Potential Fixes:**
1. Verify the controller route attributes (e.g., `[Route("api/[controller]")]`).
2. Ensure the backend server is actually running on the expected port (default: 5000 or 5001).

## 🐛 Debugging Tips
- **Backend:** Check the terminal output for stack traces.
- **Frontend:** Open Chrome DevTools (F12) > Console & Network tabs.
- **Database:** Use a tool like Azure Data Studio or pgAdmin to verify data exists.

## 🆘 Still Stuck?
- Compare your code against the `solution/` folder.
- Check the [Chapter Content] for missed concepts.

