using SQLite;
using OfflineApp.Models;

namespace OfflineApp.Services
{
    public class JobRepository
    {
        SQLiteAsyncConnection _db;

        async Task Init()
        {
            if (_db is not null)
                return;

            var dbPath = Path.Combine(FileSystem.AppDataDirectory, "FieldService.db3");
            _db = new SQLiteAsyncConnection(dbPath);
            await _db.CreateTableAsync<Job>();
        }

        public async Task<List<Job>> GetJobsAsync()
        {
            await Init();
            return await _db.Table<Job>().ToListAsync();
        }

        public async Task SaveJobAsync(Job job)
        {
            await Init();
            // TODO: Implement "IsDirty" logic here based on Connectivity
            await _db.InsertOrReplaceAsync(job);
        }
    }
}
