using SQLite;

namespace OfflineApp.Models
{
    public class Job
    {
        [PrimaryKey, AutoIncrement]
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public bool IsCompleted { get; set; }
        
        // Synchronization flags
        public bool IsDirty { get; set; }
        public DateTime LastModified { get; set; }
    }
}
