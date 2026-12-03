# Security Policy

This repository is a curated list of links with GitHub Actions and submission-validation scripts. Risks include compromised linked projects, unsafe automation, dependency vulnerabilities, and untrusted issue or PR content. The write-capable intake workflow must only execute trusted main-branch code. Never execute code from a submitted project in a privileged workflow.

## What to report

- A listed project that was **compromised or hijacked** (a repo you believe lost ownership, or a maintainer account that was taken over).
- A listed project that **distributes malware**, steals credentials, or is a phishing page in disguise.
- Malicious content smuggled through the issue tracker or a pull request, such as links in commit messages or template fields that point to phishing sites.
- Fake projects a contributor is trying to slip into the list: fabricated repositories, AI-generated submissions, or repos that copy another student's work.

## How to report

Do not open a public issue for active abuse. Email the maintainers at **shivammahajan.mail@gmail.com** and include:

1. The repository URL and the entry line from `README.md`.
2. What you observed and why you believe it is malicious or compromised (screenshots or commit hashes help).
3. Whether the issue is urgent (active credential theft) or routine (archived repo that should be removed).

Reports are acknowledged within 72 hours. Urgent reports get an immediate removal of the entry, before any investigation concludes. False positives are easier to fix than stolen credentials.

## Responsible disclosure timeline

1. Report received and acknowledged. Entry is removed or frozen immediately for urgent cases.
2. Maintainers verify within 7 days and keep the reporter updated.
3. After resolution, the entry is either restored (false positive) or the removal is made permanent and noted in the commit message.

## General note

This is a student-run list. If a project looks too good to be true, tell us. That is exactly what this policy is for.