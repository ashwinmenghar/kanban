import { getRepository } from '@/services';
import { reorderBoardsSchema } from '@/lib/validation';
import { handler, parse } from '../../_lib';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request) => {
  const { orderedIds } = await parse(request, reorderBoardsSchema);
  await getRepository().reorderBoards(orderedIds);
  return new Response(null, { status: 204 });
});
