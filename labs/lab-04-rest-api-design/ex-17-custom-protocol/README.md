# Exercise 04.17: Custom Protocol Design

**Difficulty:** 🔴 Expert

## 🎯 Goal
Design a custom application-level protocol on top of TCP/UDP (Conceptual).

## 📋 Scenario
REST is too heavy for your IoT sensors. You need a lightweight binary protocol.

## 📝 Requirements
1.  Define a packet structure: `[Header: 1 byte][Length: 2 bytes][Payload: N bytes][Checksum: 1 byte]`.
2.  Implement a simple serializer/deserializer in code.
3.  Simulate sending a "Temperature Reading" packet.

## 🚀 Instructions
1.  Define the byte layout.
2.  Write a `Packet` class.
3.  Write `serialize()` and `deserialize()` methods.

## ✅ Verification
- Verify that the serialized bytes match your spec.
- Verify that you can reconstruct the object from bytes.

## ✅ Verification
- Check X
