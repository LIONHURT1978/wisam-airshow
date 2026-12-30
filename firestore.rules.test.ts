/**
 * Security Rule Assertion Matrix for WISAM AVIATION MUSEUM
 * Verifies the "Dirty Dozen" adversarial scenarios documented in security_spec.md.
 */

export const DIRTY_DOZEN_EXPECTATIONS = [
  { id: 1, scenario: 'Unauthenticated write to /aircraft/test-jet', expected: 'PERMISSION_DENIED' },
  { id: 2, scenario: 'Unverified admin email spoof writing to /aircraft/spoof', expected: 'PERMISSION_DENIED' },
  { id: 3, scenario: 'Non-admin member creating /aircraft/fake-plane', expected: 'PERMISSION_DENIED' },
  { id: 4, scenario: 'Non-admin listing draft aircraft', expected: 'PERMISSION_DENIED' },
  { id: 5, scenario: 'Shadow field injection (isVerified: true) on aircraft', expected: 'PERMISSION_DENIED' },
  { id: 6, scenario: 'Self-assigned admin role on /users/uid1 create', expected: 'PERMISSION_DENIED' },
  { id: 7, scenario: 'Role escalation on /users/uid1 update', expected: 'PERMISSION_DENIED' },
  { id: 8, scenario: 'Cross-user PII read on /users/other-uid', expected: 'PERMISSION_DENIED' },
  { id: 9, scenario: 'Oversized 200-char document ID injection', expected: 'PERMISSION_DENIED' },
  { id: 10, scenario: 'Spoofed createdAt timestamp on /submissions/sub1', expected: 'PERMISSION_DENIED' },
  { id: 11, scenario: 'Submission author impersonation', expected: 'PERMISSION_DENIED' },
  { id: 12, scenario: 'Non-admin approving own submission', expected: 'PERMISSION_DENIED' },
] as const;
