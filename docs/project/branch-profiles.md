# Sprint 6 · LINGO-416, LINGO-417, LINGO-418

Run the Prisma migration before deploying API and Admin. Existing organizations and branches each default to Asia/Ho_Chi_Minh. Timezones are independent metadata. Stored learning timestamps do not change.

Under branch permissions, expand an organization or branch. Only system admins may edit a profile or suspend and restore a branch. POST /api/v1/access/profile accepts id, version and kind. For organization or branch include name and timezone. For status include suspended. On conflict (409) refresh and review current values before saving. Branch name uniqueness follows the database constraint within each organization.

Suspension hides a branch from its members, blocks roster changes and filters classrooms and reports. Account sessions, other memberships and global self-study remain available. Classrooms, submissions and roles persist on restore. Verify profile changes in config audit under access. Refresh open tabs to discard any previously loaded views.

Regression tests run in tests/integration/platform.mjs and tests/e2e/browser.mjs. On rollback restore suspended branches before running an older API that cannot enforce this status. Keep additive columns intact.
