'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { WEBSITES_QUERY_KEY } from '@/features/dashboard/use-websites';
import { templatesApi } from './api';

export function useTemplateCategories() {
  return useQuery({
    queryKey: ['templates', 'categories'],
    queryFn: templatesApi.categories,
  });
}

export function useTemplates(category?: string, q?: string) {
  return useQuery({
    queryKey: ['templates', 'list', category ?? 'All', q ?? ''],
    queryFn: () => templatesApi.list({ category, q }),
  });
}

export function useTemplateDetail(templateId: string) {
  return useQuery({
    queryKey: ['templates', 'detail', templateId],
    queryFn: () => templatesApi.get(templateId),
    enabled: Boolean(templateId),
  });
}

export function useUseTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      templateId,
      data,
    }: {
      templateId: string;
      data: Parameters<typeof templatesApi.use>[1];
    }) => templatesApi.use(templateId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}
