import { getRepository } from '@/services';
import { updateSectionSchema } from '@/lib/validation';
import { handler, json, parse } from '../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ sectionId: string }> };

export const PATCH = handler(async (request, { params }: Ctx) => {
  const { sectionId } = await params;
  const input = await parse(request, updateSectionSchema);
  const section = await getRepository().updateSection(sectionId, input);
  return json(section);
});

export const DELETE = handler(async (_request, { params }: Ctx) => {
  const { sectionId } = await params;
  await getRepository().deleteSection(sectionId);
  return new Response(null, { status: 204 });
});
