# Guardian view security rollout (draft)
Do not merge or deploy this branch until the site's Firebase rules have been reviewed and tested. Main retains the maintenance view. The old client code cannot be trusted, including in older public revisions; treat it as revoked and rotate it anywhere else it was reused.

## Data contract
- Firebase Auth: Google sign-in; guardian UID is obtained from the authenticated session.
- `guardianSummaries/{guardianUid}`: administrator-provisioned document; no client-side writes or listing. Do not set active until the guardian is verified by the teacher.
- Fields: `active` (boolean), `roadmap` (array of {title, detail}), `homework` (array of {task, date, done, note}). Include only the information approved for that guardian, not learner identifiers, email, underlying records, links or teacher-only notes.
- A missing, inactive or inaccessible document is denied by the UI. The view reads from the server, not an offline cache. Multiple guardians can be provisioned with distinct UID documents.

## Firebase rule addition (must be merged with current deployed rules, not a replacement)
```
match /guardianSummaries/{guardianUid} {
  allow get: if request.auth != null
             && request.auth.uid == guardianUid
             && resource.data.active == true;
  allow list, create, update, delete: if false;
}
```
Inspect every overlapping match: Firestore grants if ANY matching allow is true; a broad wildcard can defeat this restriction. Preserve the existing app's authorized student/teacher access, and ensure `assignments` and other student collections deny anonymous and unrelated reads/writes. Do not broaden access to support the guardian view. Administrator provisioning via console or trusted server bypasses client rules and must verify the guardian-to-student relationship. Only after successful validation, provision approved summary values; never publish them in Git.

## Acceptance gate before release
Use synthetic documents/accounts in Rules Playground or emulator:
- signed-out get of an active summary: denied
- matching signed-in UID get of own active summary: allowed
- matching UID get of inactive summary: denied
- different UID get: denied
- list and write as guardian: denied
- direct reads of private assignments/learner collections by anonymous or unrelated account: denied
- legitimate student/teacher flows: unchanged
- actual website: sign-in, revoked permissions, logout, returned session, denied user, separate authorized summary, refresh.
Verify production deployed rule version and site commit before reopening. No real learner data required for these tests.
