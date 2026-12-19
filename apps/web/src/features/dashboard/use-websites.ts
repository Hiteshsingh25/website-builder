'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { websitesApi } from './api';

export const WEBSITES_QUERY_KEY = ['websites'] as const;

export function useWebsites(page = 1, limit = 20) {
  return useQuery({
    queryKey: [...WEBSITES_QUERY_KEY, page, limit],
    queryFn: () => websitesApi.list(page, limit),
  });
}

export function useCreateWebsite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: websitesApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}

export function useUpdateWebsite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      websiteId,
      data,
    }: {
      websiteId: string;
      data: Parameters<typeof websitesApi.update>[1];
    }) => websitesApi.update(websiteId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}

export function useDeleteWebsite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: websitesApi.delete,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}

export function useDuplicateWebsite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: websitesApi.duplicate,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}
