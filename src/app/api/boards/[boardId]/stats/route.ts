import { getRepository } from '@/services';
import { handler, json } from '../../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ boardId: string }> };

export const GET = handler(async (_request, { params }: Ctx) => {
  const { boardId } = await params;
  const stats = await getRepository().getBoardStats(boardId);
  return json(stats);
});
