# BolSahayak

BolSahayak helps people prepare a clear civic complaint in Hindi or English by speaking or typing. It classifies common infrastructure issues and creates an editable draft; it does not submit complaints to public agencies.

## Run locally

```sh
bun install
bun run dev
```

Open the local address printed by Vite. The app does not require an account, API key, or backend service.

## Use the app

1. Choose Hindi or English.
2. Tap the microphone and describe the problem, or type it into the text box.
3. Review and edit the recognized words, then prepare the complaint.
4. Listen to the draft, copy it, or start a new complaint.

Voice recognition uses your browser's Web Speech support when available. Availability and recognition handling vary by browser; typed input is always available. Complaint categories and locations are estimated with local keyword rules and may need review. Drafts are not sent to BolSahayak, submitted to a government office, or assigned a tracking number.

## Checks

```sh
bunx vitest run
```

## Built with

- TanStack Start and React
- TypeScript and Tailwind CSS
- Browser Web Speech APIs
- Local keyword-based complaint classification and drafting