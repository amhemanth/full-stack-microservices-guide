# Chapter 68: Mobile Auth & Security

**Time to Read:** 45 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 46 (IAM)
**Labs:** Lab 68

---

## Chapter Overview

You cannot store secrets in a mobile app. Anyone can decompile your APK and find them.

In this chapter, we will implement **OIDC with PKCE** (Proof Key for Code Exchange), the standard for securing public clients. We will also learn how to use Biometric Authentication (FaceID/TouchID) to secure the app.

---

## 🔬 Lab 66: Secure Mobile Authentication

In this lab, you will secure your mobile app.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **OIDC & PKCE** | Implement the Authorization Code flow with PKCE. | 45 min |
| **2** | **Secure Storage** | Store the Refresh Token in the device's Keychain/Keystore. | 30 min |
| **3** | **Biometric Auth** | Prompt for FaceID/TouchID before accessing sensitive data. | 30 min |
| **4** | **Token Refresh** | Silently refresh the access token in the background. | 30 min |
| **5** | **Deep Linking** | Handle the redirect back to the app after login. | 20 min |

> **[Open Lab 66 Instructions](../../labs/lab-66-mobile-auth-security/README.md)**

---

## Mobile Security Threats


---

## 🧠 Interesting Questions
[Read Chapter 66 Interesting Questions](../../interesting-questions/ch66-interesting.md)

## 🎤 Interview Prep
[Read Chapter 66 Interview Questions](../../interviews/ch66-interviews.md)



## 💻 Coding Drills
[Start Chapter 68 Coding Drills](../../coding-drills/ch68-coding-drills.md)
