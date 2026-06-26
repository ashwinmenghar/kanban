import { getRepository } from '@/services';
import { handler, json } from '../../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ cardId: string }> };

export const POST = handler(async (_request, { params }: Ctx) => {
  const { cardId } = await params;
  const card = await getRepository().duplicateCard(cardId);
  return json(card, 201);
});
