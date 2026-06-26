import { getRepository } from '@/services';
import { updateCardSchema } from '@/lib/validation';
import { handler, json, parse } from '../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ cardId: string }> };

export const PATCH = handler(async (request, { params }: Ctx) => {
  const { cardId } = await params;
  const input = await parse(request, updateCardSchema);
  const card = await getRepository().updateCard(cardId, input);
  return json(card);
});

export const DELETE = handler(async (_request, { params }: Ctx) => {
  const { cardId } = await params;
  await getRepository().deleteCard(cardId);
  return new Response(null, { status: 204 });
});
