# Campfire — AI Usage Report

## Tools Used

Claude and ChatGPT were used as AI-assisted development tools throughout the project.

## How AI Assisted

- Project architecture and feature brainstorming.
- Next.js and TypeScript code generation.
- Supabase integration and database design.
- Debugging routing, permissions and authentication errors.
- UI redesign and accessibility considerations.
- Adaptive recommendation algorithm development.
- Automated test generation.

## Human Implementation and Validation

I integrated the generated code into the project, configured the database, tested features in separate browser sessions, reported errors and verified corrections.

I also reviewed the interface and requested changes to reduce clutter and improve the overall user experience.

## Example Prompt Topics

- Building the shared campfire experience.
- Fixing Supabase permission errors.
- Designing a more realistic user interface.
- Developing explainable adaptive recommendations.
- Improving session security and rate limiting.

## Intelligence Within the Application

Campfire implements on-device preference learning using statistical feedback scores and camera motion detection through frame differences.

These are lightweight, deterministic techniques rather than generative AI or trained pose-estimation models.

## Validation Results

All 10 executed automated tests passed, covering recommendation behaviour, authentication, session isolation and squad synchronisation.

## Responsible Development

The prototype prioritises privacy, transparent recommendations and supportive interactions. AI-generated code still requires further review before production use.