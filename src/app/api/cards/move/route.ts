import { getRepository } from '@/services';
import { moveCardSchema } from '@/lib/validation';
import { handler, parse } from '../../_lib';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request) => {
  const { cardId, toSectionId, orderedIds } = await parse(request, moveCardSchema);
  await getRepository().moveCard(cardId, toSectionId, orderedIds);
  return new Response(null, { status: 204 });
});
