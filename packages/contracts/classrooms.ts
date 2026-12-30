export type Room = {
  id: string;
  branchId: string;
  branch: string;
  name: string;
  teacher: string | null;
  student: boolean;
  work: { editionId: string; lesson: string; active: boolean }[];
  roster: { username: string; results: { editionId: string; score: number }[] }[];
};
