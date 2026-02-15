import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { SpellConfiguration } from '../backend';

export function useGetAllCallerConfigs() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<Array<[string, SpellConfiguration]>>({
    queryKey: ['spellConfigurations'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllCallerConfigs();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
  };
}

export function useSaveCallerConfig() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      config,
    }: {
      name: string;
      config: SpellConfiguration;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setCallerConfig(name, config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spellConfigurations'] });
    },
  });
}

export function useDeleteCallerConfig() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteCallerConfig(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spellConfigurations'] });
    },
  });
}
