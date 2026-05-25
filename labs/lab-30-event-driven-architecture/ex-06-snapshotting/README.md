# Exercise 30.06: Snapshotting

##  Goal
If a stream has 10,000 events, replaying is slow. **Snapshotting** saves the state every N events so we only replay from there.

##  Instructions

### 1. Configure Snapshotting
In Marten, it's trivial.

`csharp
options.Projections.Snapshot<Product>(SnapshotLifecycle.Inline);
`

### 2. Verify
- Add 100 events.
- Load the aggregate.
- Marten will load the latest snapshot and apply only the new events.

##  Verification
- Check the database. You will see a table storing the full JSON state of the Product.
