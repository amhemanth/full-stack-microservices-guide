# Exercise 30.08: Event Versioning

##  Goal
Events are immutable. You can't change them. But requirements change. How do we handle "Version 2" of an event?

##  Instructions

### 1. The Problem
OrderCreated has Address. Now we need ShippingAddress and BillingAddress.

### 2. Upcasting
We create a transformer that converts V1 to V2 on the fly during read.

`csharp
public class OrderCreatedV1
{
    public string Address { get; set; }
}

public class OrderCreatedV2
{
    public string ShippingAddress { get; set; }
    public string BillingAddress { get; set; }
}

public class OrderUpcaster : IEventUpcaster<OrderCreatedV1, OrderCreatedV2>
{
    public OrderCreatedV2 Upcast(OrderCreatedV1 oldEvent)
    {
        return new OrderCreatedV2 
        { 
            ShippingAddress = oldEvent.Address, // Default
            BillingAddress = oldEvent.Address 
        };
    }
}
`

##  Verification
- Save a V1 event.
- Read it back as V2. The upcaster should handle the mapping.
