# API
Use Nest controllers for transport and guards. Keep SQL and Prisma out of controller files. Authorization must use the authenticated actor. Domain functions must not import Nest or Prisma. Use RecordPort for result writes. Service calls that affect quotas must share the attempt transaction. Test both legacy and versioned paths for existing functionality.
