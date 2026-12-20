# Code0 extension QA assessment

**Karnsingh Bhosale · Software Test Engineer Intern · 20 December 2026**

[Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was evaluated against the [pinned Last-Mile Dispatch checkout](https://github.com/KarnsinghBhosale/last-mile-dispatch/tree/e39eb39f9f505231e0f410e78609309e6a22bda9). The repository supplied reference code for navigation, dependency tracing and Git history checks. Application quality was outside the assessment.

**Partial execution** · 45 cases designed · 32 passed · 0 failed · 13 blocked

| File | Contents |
| --- | --- |
| [QA report](Code0-QA-Report.pdf) | Environment, coverage matrix, findings, retest plan, five reflections and the complete case register |
| [Test cases](Code0-Test-Cases.csv) | Filterable UTF-8 data for Excel or Google Sheets, with preconditions, steps, expected and actual results, status and evidence references |
| [Evidence](Code0-Evidence.pdf) | 55 screenshots. Each E-number matches its PDF page. Download the file if GitHub preview is unavailable. |

## Scope and limitations

Desktop VS Code 1.151.1 could not open its IPC socket. Code0 2.3.5 ran in OpenVSCode Server 1.109.5 on Debian 13. Local navigation, file changes and Git attribution were tested in disposable checkouts. All 69 tracked files matched the pinned GitHub tree. Local history differed, so attribution was compared with Git in the same checkout.

Two setup cases and four panel cases were blocked. Authentication stopped at the external handoff. The webview failed to load, leaving seven additional AI cases without a conversation. Their reference answers were checked against source. No AI answer was scored and no confirmed Code0 defect was isolated.

The next run should use desktop VS Code with an authorized account, working webviews and an indexed project. Repeat C01, C05 and C34–C37, then record the actual responses for C39–C45. Preserve the current evidence as a baseline.
