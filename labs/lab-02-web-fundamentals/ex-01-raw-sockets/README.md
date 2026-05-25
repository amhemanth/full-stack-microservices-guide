# Exercise 02.01: Raw Sockets

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand HTTP by building a server from scratch using raw TCP sockets.

## 📋 Scenario
You rely on Kestrel/IIS, but how does HTTP actually work over TCP?

## 📝 Requirements
1.  Create a C# Console App.
2.  Use `TcpListener` to listen on port 8080.
3.  Accept a client connection.
4.  Read the raw bytes and print them (The HTTP Request).
5.  Send back a raw string: `HTTP/1.1 200 OK\r\n\r\nHello World`.

## 🚀 Instructions
1.  `var server = new TcpListener(IPAddress.Any, 8080); server.Start();`
2.  `var client = await server.AcceptTcpClientAsync();`
3.  `var stream = client.GetStream();`
4.  Read from stream -> Print to Console.
5.  Write to stream -> `Encoding.UTF8.GetBytes(...)`.

## ✅ Verification
- Run the app.
- Open browser to `http://localhost:8080`.
- Browser should show "Hello World".
- Console should show headers like `GET / HTTP/1.1`, `Host: localhost:8080`.
