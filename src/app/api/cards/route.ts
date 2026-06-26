import { getRepository } from '@/services';
import { createCardSchema } from '@/lib/validation';
import { handler, json, parse } from '../_lib';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request) => {
  const input = await parse(request, createCardSchema);
  const card = await getRepository().createCard(input);
  return json(card, 201);
});
