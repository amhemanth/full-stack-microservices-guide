# Exercise 32.02: Circuit Breaker

##  Goal
If a service is down, retrying is pointless and harmful. Stop calling it for a while to let it recover.

##  Instructions

### 1. Define Policy
`csharp
var circuitBreaker = Policy
    .Handle<HttpRequestException>()
    .CircuitBreakerAsync(
        exceptionsAllowedBeforeBreaking: 2,
        durationOfBreak: TimeSpan.FromMinutes(1),
        onBreak: (ex, time) => { Console.WriteLine("Circuit OPEN"); },
        onReset: () => { Console.WriteLine("Circuit CLOSED"); }
    );
`

### 2. Execute
Wrap your calls in this policy.
If 2 failures happen, the 3rd call will immediately throw BrokenCircuitException without hitting the network.

##  Verification
- Fail the service 3 times.
- The 4th call should fail *instantly* (check timing).
- Wait 1 minute.
- The next call should go through.
