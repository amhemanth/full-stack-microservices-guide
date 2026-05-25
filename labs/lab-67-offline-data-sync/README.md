# Lab 67: Offline Data Sync with SQLite

## 📱 Scenario
You are building a "Field Service" application for technicians who visit remote sites with poor internet connectivity. They need to view their assigned jobs and mark them as "Complete" even when offline. When connectivity is restored, the app must sync changes back to the server.

## 🎯 Objectives
1.  **Local Storage:** Implement SQLite to store `Job` records on the device.
2.  **Sync Logic:** Create a `SyncService` that pushes local changes to a mock API.
3.  **Connectivity:** Use `Connectivity.Current` to detect network status.

## 🛠️ Prerequisites
*   Visual Studio 2022 with MAUI workload.
*   NuGet Package: `sqlite-net-pcl`.

## 🚀 Exercises

### Exercise 1: Setup SQLite
1.  Open the `starter/OfflineApp` project.
2.  Add the `sqlite-net-pcl` NuGet package.
3.  Define a `Job` entity:
    ```csharp
    public class Job
    {
        [PrimaryKey, AutoIncrement]
        public int Id { get; set; }
        public string Title { get; set; }
        public bool IsCompleted { get; set; }
        public bool IsDirty { get; set; } // True if changed offline
    }
    ```

### Exercise 2: The Repository Pattern
1.  Create a `JobRepository` class.
2.  Implement `Init()`, `GetAllJobs()`, and `SaveJob()`.
    ```csharp
    public async Task SaveJobAsync(Job job)
    {
        if (Connectivity.Current.NetworkAccess != NetworkAccess.Internet)
        {
            job.IsDirty = true; // Mark for sync
        }
        await _db.InsertOrReplaceAsync(job);
    }
    ```

### Exercise 3: The Sync Service
1.  Create a `SyncService` that runs in the background.
2.  Implement a `SyncNow()` method:
    *   Query all jobs where `IsDirty == true`.
    *   Send them to the API (mocked).
    *   If successful, set `IsDirty = false` and update local DB.

### Exercise 4: UI Integration
1.  Bind the UI to the local SQLite database, NOT the API directly.
2.  Add a "Sync" button that is enabled only when online.

## 🔍 Troubleshooting
*   **Database Locked:** Ensure you await all database calls and don't open multiple connections.
*   **Path Errors:** Use `FileSystem.AppDataDirectory` to store the DB file.

## 📚 Resources
*   [MAUI Local Databases](https://learn.microsoft.com/dotnet/maui/data-cloud/database-sqlite)
