import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api-client';
import type { Snapshot, Preferences } from './index';
export function useSettings(user: string, admin = false) {
  const path = admin ? 'admin/settings' : 'settings/me';
  const queryKey = [path, user];
  const client = useQueryClient();
  const query = useQuery({
    queryKey,
    enabled: !!user,
    queryFn: () => api<Snapshot>(path),
    retry: false,
    refetchOnWindowFocus: true,
    gcTime: 0,
  });
  const mutation = useMutation({
    mutationFn: async (input: Pick<Snapshot, 'values' | 'locked' | 'version'>) =>
      api<Snapshot>(
        path,
        admin ? input : { version: input.version, values: input.values },
        'PUT'
      ),
    onSuccess: async (data) => {
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, data);
      if (admin) void client.invalidateQueries({ queryKey: ['configAudit'] });
    },
  });
  const data = query.data;
  function save(values: Partial<Preferences>, locked = data?.locked ?? []) {
    if (data && !mutation.isPending)
      mutation.mutate({ values, locked, version: data.version });
  }
  return {
    data,
    save,
    pending: mutation.isPending,
    saved: mutation.isSuccess,
    error: query.isError || mutation.isError,
    reload: () => {
      mutation.reset();
      void query.refetch();
    },
  };
}
