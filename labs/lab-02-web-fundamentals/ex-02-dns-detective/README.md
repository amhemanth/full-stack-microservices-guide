# Exercise 02.02: DNS Detective

**Difficulty:** 🟢 Basic

## 🎯 Goal
Trace how a domain name becomes an IP address.

## 📋 Scenario
Your app can't connect to the database. Is it the network or DNS?

## 📝 Requirements
1.  Use `nslookup` to find the IP of `google.com`.
2.  Use `nslookup` to query a specific DNS server (e.g., 8.8.8.8).
3.  Check your local `hosts` file.

## 🚀 Instructions
1.  Open terminal.
2.  `nslookup google.com`.
3.  `nslookup google.com 8.8.8.8`.
4.  Edit `C:\Windows\System32\drivers\etc\hosts` (or `/etc/hosts`).
5.  Add `127.0.0.1 myfake.site`.
6.  Ping `myfake.site`.

## ✅ Verification
- `nslookup` should return an IP.
- `ping myfake.site` should ping localhost.
