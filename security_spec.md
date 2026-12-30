# Security Specification — WISAM AVIATION MUSEUM

## 1. Data Invariants
1. Default-deny catch-all at the root of `/databases/{database}/documents`.
2. Public encyclopedia catalog records (`aircraft`, `manufacturers`, `countries`, `historicalEvents`, `engineeringDiagrams`, `mediaItems`, `references`, `translations`) may be read (`get`/`list`) only when `resource.data.status == 'published'` or by a verified administrator (`isAdmin()`).
3. All catalog writes (`create`, `update`, `delete`) require verified authentication (`email_verified == true`), strict `isAdmin()` lookup (bootstrap email `wisamfeed@gmail.com` with `email_verified == true` OR `/admins/$(request.auth.uid)`), strict `isValidId()`, full schema blueprint validation, `createdAt == request.time` on create, `updatedAt == request.time` on update, and immutable `createdAt` on update.
4. `users/{userId}` documents contain private account info and are strictly readable only by `request.auth.uid == userId` or `isAdmin()`. Users cannot self-assign `editor` or `admin` roles on creation or modify `role` on update.
5. `admins/{adminId}` documents can only be modified by an existing verified admin. A signed-in user may `get` only their own `admins/{uid}` document to check UI visibility.
6. `submissions/{submissionId}` may be created by any verified signed-in user with `authorId == request.auth.uid` and `reviewStatus == 'pending'`. Only the author or an admin may read/list them. Only an admin may transition `reviewStatus` to `approved` or `rejected`; terminal states cannot be altered by non-admins.
7. Every string and array field carries explicit `.size()` boundaries to prevent resource-exhaustion payloads.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/aircraft/test-jet` -> `PERMISSION_DENIED`.
2. Unverified admin email spoof (`email: 'wisamfeed@gmail.com', email_verified: false`) writing to `/aircraft/spoof` -> `PERMISSION_DENIED`.
3. Non-admin member creating `/aircraft/fake-plane` -> `PERMISSION_DENIED`.
4. Non-admin listing unpublished draft aircraft (`status: 'draft'`) -> `PERMISSION_DENIED`.
5. Shadow field injection on `/aircraft/new-plane` (`{ ..., isVerified: true }`) -> `PERMISSION_DENIED`.
6. Self-assigned admin role on `/users/uid1` create (`{ role: 'admin' }`) -> `PERMISSION_DENIED`.
7. Role escalation on `/users/uid1` update (`affectedKeys: ['role']`) -> `PERMISSION_DENIED`.
8. Cross-user read on `/users/other-uid` -> `PERMISSION_DENIED`.
9. Oversized ID injection (`/aircraft/` + 200-char string) -> `PERMISSION_DENIED`.
10. Spoofed `createdAt` client timestamp on `/submissions/sub1` -> `PERMISSION_DENIED`.
11. Submission author impersonation (`authorId != request.auth.uid`) -> `PERMISSION_DENIED`.
12. Non-admin approving own submission (`reviewStatus: 'approved'`) -> `PERMISSION_DENIED`.
