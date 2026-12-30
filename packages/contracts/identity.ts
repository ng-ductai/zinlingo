export type IdentityStatus = {
  sessions: number;
  verifiedEmail: string | null;
  googleLinked: boolean;
  googleEnabled: boolean;
  mailEnabled: boolean;
};
export type IdentityAction = 'verify' | 'reset';
