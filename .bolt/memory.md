# Project memory

## Product intent & audience

- Project is an online resume builder ("construtor de currículos online") built with Vite + React.
- End users are job candidates creating resumes.
- No recruiter portal exists in this project; "APA portais de acesso" is a separate external system.

## Brand personality & voice

- Assistant communicates in Portuguese when the user writes in Portuguese.

## Visual design & UX direction

- No design work has occurred yet; no inferred UI patterns to record.

## Decisions, constraints & rationale

- `.bolt/prompt` exists with global instructions for beautiful, production-worthy design and default stack usage (JSX, Tailwind, React hooks, Lucide React).
- Scope boundary: issues related to "APA portais de acesso" (recruiter/candidate login) are out of scope for this project.

## Open questions & assumptions

- User may be conflating the external APA system with this resume-builder project; confirmation pending.
- The exact error message shown to recruiters/candidates on the APA portal has not been shared yet.
- Whether any integration between this resume builder and the APA system is needed remains unclear.