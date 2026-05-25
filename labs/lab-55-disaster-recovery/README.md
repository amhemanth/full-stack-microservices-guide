# Lab 55: Disaster Recovery Simulation

## Objective
Simulate a failure scenario and execute a Disaster Recovery (DR) plan.

## Scenario: Database Failure
Your primary database region has gone offline. You must failover to the secondary region.

## Steps
1. **Detection**: Review logs to confirm database connectivity loss.
2. **Declaration**: Officially declare a disaster event.
3. **Failover**: Update connection strings to point to the secondary replica.
4. **Verification**: Ensure the application is reading from the secondary.
5. **Failback**: Once the primary is restored, sync data and switch back.

## Deliverable
Fill out the dr-plan-execution-log.md during the simulation.
