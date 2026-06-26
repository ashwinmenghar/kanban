import { getRepository } from '@/services';
import { reorderSectionsSchema } from '@/lib/validation';
import { handler, parse } from '../../_lib';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request) => {
  const { boardId, orderedIds } = await parse(request, reorderSectionsSchema);
  await getRepository().reorderSections(boardId, orderedIds);
  return new Response(null, { status: 204 });
});
