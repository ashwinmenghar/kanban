import { getRepository } from '@/services';
import { createSectionSchema } from '@/lib/validation';
import { handler, json, parse } from '../_lib';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request) => {
  const input = await parse(request, createSectionSchema);
  const section = await getRepository().createSection(input);
  return json(section, 201);
});
