# Contributing to Awesome Chitkara Projects

First of all: thank you. Every entry on this list is someone who decided that their work should help the next student. This document explains, in depth, where your project will appear, what the bar is, and how the review works. If a rule here stops you from submitting, that is a bug in the rule, not in you; open an issue and say so.

This project is released with a [Contributor Code of Conduct](code-of-conduct.md). By participating you agree to abide by its terms.

## What this list is

`awesome-chitkara-projects` is a curated list of awesome projects built by students, alumni and faculty of Chitkara University (Rajpura and Baddi campuses, all batches). It follows the conventions of the [awesome](https://github.com/sindresorhus/awesome) ecosystem:

- It is a **curation, not a collection**. Only projects you would personally recommend make it.
- Entries live in **one file, `README.md`**, one markdown line per project.
- The list itself is **CC0 (public domain)**. Every project keeps its own license.

## Where your project will appear

Your project appears as a single line under the matching category heading in `README.md`:

```markdown
- [Project Name](https://github.com/user/repo) - One-line objective description.
```

Anatomy of an entry:

| Part | Rule |
|---|---|
| `- [Project Name]` | Title-cased project name, exactly as the repository names it. |
| `(https://github.com/user/repo)` | The repository URL. Direct link, no `#readme` suffix needed for projects. |
| ` - ` | Dash + space separates link and description. |
| Description | Starts with an uppercase letter, ends with a period. Objective: what the project does, not a tagline. No marketing blurb, no emoji, no trailing adjectives, and it must not contain the words "Awesome Chitkara Projects". |
| Position | **Bottom of the category list.** Entries are appended, not alphabetised, so the diff stays reviewable. |

One project = one line = one pull request. Multiple projects from one person need separate pull requests. If no category fits, open an issue proposing a new section instead of forcing the entry somewhere.

Example of a correct entry:

```markdown
- [Campus Cab](https://github.com/student/campus-cab) - Ride-sharing web app for intra-campus travel with live tracking.
```

Wrong versions that will be sent back:

```markdown
- Campus Cab - ride sharing app.                                  (missing link, lowercase start)
- [Campus Cab] - Coolest app ever, must see!                      (no URL, marketing blurb)
- [CAMPUS-CAB](https://github.com/student/campus-cab)             (inconsistent casing, no description)
```

## The quality bar

Every submission must pass all of the following:

- **Affiliation.** Built by a current student, alumni, or faculty of Chitkara University. State the affiliation (campus, batch or year) in the pull request body. Maintainers may ask for proof, which is any public signal that ties you to the university.
- **Public.** The repository must be public and contain the project. Private repositories, empty repositories, and links to a landing page are not listed.
- **Original work.** The project is your own (or your team's) work. Exact copies of course handouts, tutorial reuploads, and forks of popular projects without meaningful, demonstrated changes are not accepted.
- **Documented.** The repository has a README that explains what the project does and how to run it. A project without setup or usage instructions does not qualify.
- **Alive.** The project has meaningful activity within the last 12 months, or is demonstrably complete and final. Archived, deprecated, and abandoned repositories are not listed (this mirrors the awesome guidelines: only awesome and maintained items).
- **Any license is fine**, including none for student projects, but the source must be readable in the repository. The list being CC0 does not affect your project's license.

What never gets listed: private repos, freshly created empty repos, links to external downloads, closed-source binaries, AI-generated submissions, and projects flagged by the reviewer as not verifiable.

## How the list is verified

Two automated checks run on every change, so the list cannot silently rot:

- **awesome-lint** (on every push and pull request) enforces the format rules in this document: badge, table of contents, entry grammar, duplicate links, missing final newline.
- **Link check** (nightly and on every change to a Markdown file) probes every URL in `README.md`, `CONTRIBUTING.md`, and `code-of-conduct.md`, and flags dead or moved repositories. A red link-check run opens an issue; the entry is removed if the project does not come back or move within 30 days.

Human verification still happens on top of the bots: a maintainer opens your repository and confirms the code, the README, and the project's identity.

## Maintainer policy

- **Merges.** One maintainer approves a pull request for it to merge. New entries wait a 48-hour quiet window so other maintainers and the community can raise objections. Simple fixes (typos, dead links, removals) merge immediately.
- **Reviews.** Expect a response within 3 to 7 days. "Request changes" is the polite middle ground, not a rejection.
- **Disputes.** Anything contested moves to an issue. If the community clearly disagrees with a decision, the maintainers side with the community.
- **Removals.** Entries whose repositories are archived, deleted, or silent for 12+ months are removed by maintainer pull request. The author is free to resubmit if the project comes back to life.

## Pre-submission checklist

- [ ] Read CONTRIBUTING.md and code-of-conduct.md.
- [ ] Repository is public and owned by a Chitkara student, alumni, or faculty member.
- [ ] README exists with setup and usage instructions.
- [ ] Entry format exact: `- [Project Name](URL) - Sentence.`
- [ ] Entry placed at the bottom of the correct category.
- [ ] No duplicate entry exists.
- [ ] Pull request title is `Add <Project Name>` and the checklist from the template is filled in.
- [ ] CI is green on the pull request (this runs automatically).

## How to contribute, step by step

1. **Fork** this repository.
2. Create a branch: `git checkout -b add/my-awesome-project`.
3. Edit `README.md`: add your line at the **bottom** of the matching category, in the exact format above.
4. Commit with a clear message, for example `Add Campus Cab`.
5. Open a pull request with the title **`Add <Project Name>`** (the title must not contain the word "Awesome").
6. Fill in the checklist from the pull request template. State your affiliation and one line on why the project should be on the list.
7. Wait for review. A maintainer typically responds within a few days.

Prefer the GitHub website path? Open `README.md`, click the edit (pencil) icon, make the change, and choose "Create a new branch for this commit and start a pull request". GitHub's own [first-contributions](https://github.com/firstcontributions/first-contributions) guide covers this flow in detail.

## The review

Maintainers check, in order:

1. The pull request title and the checklist.
2. `awesome-lint` compliance where applicable: `npx awesome-lint` (reports formatting issues to fix).
3. Entry format: link, description grammar, position at the bottom of the category, no duplicates.
4. The repository itself: public, real code, README present, not archived, not a fork-without-work.
5. Affiliation statement.

A "request changes" review is normal, not a rejection. Fix the notes, push to the same branch, and the same pull request updates. Reviews may take 3 to 7 days; do not open a draft pull request as a placeholder. Questions about whether something belongs on the list are better asked in GitHub Discussions than in issues.

## After the merge

- Your entry is live in `README.md` under its category.
- Optional: add the "Mentioned in Awesome" badge to your project README:

```markdown
[![Mentioned in Awesome Chitkara Projects](https://awesome.re/mentioned-badge.svg)](https://github.com/smresponsibilities/awesome-chitkara-projects)
```

## Updating and removing entries

- **Broken link or archived project.** Open a pull request removing or fixing the line. Removal requests are honoured quickly.
- **Your project got a new URL or name?** Same flow: one pull request, one line.
- **Dispute about an entry.** Open an issue. Maintainers listen; if enough people agree an entry does not belong, it is removed.

## FAQ

- **My project is not finished.** A public working prototype is fine, as long as the README says what state it is in.
- **My repository is private.** It cannot be listed. Make it public first, then submit.
- **I have several projects.** Great. One pull request per project, please.
- **I submitted and it was rejected.** Read the review notes, fix what was flagged, and resubmit. Rejections usually come from the quality bar, not from you.
- **Is a course assignment accepted?** Yes, if it is your original work and you own the repository.
- **Am I allowed to add someone else's project?** Only with their knowledge and consent; the affiliation statement must be theirs.
- **Faculty or alumni?** Absolutely. The list is for everyone the university produced.

## License

This repository (the list and this file) is licensed under [CC0 1.0 Universal](LICENSE), public domain. Submissions keep the licenses of their own projects.