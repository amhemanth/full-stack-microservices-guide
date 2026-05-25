# Chapter 25: Backend Testing - Coding Drills

## 🏋️ Drill 1: Unit Testing

**Task:** Write an xUnit test using the `[Fact]` attribute.



**Solution:**


```csharp
[Fact]
public void Test1() {
    Assert.True(1 == 1);
}
```


## 🏋️ Drill 2: Mocking

**Task:** Using Moq, setup a mock `IRepo` to return a user when `GetUser(1)` is called.



**Solution:**


```csharp
var mock = new Mock<IRepo>();
mock.Setup(r => r.GetUser(1)).Returns(new User { Id = 1 });
```

