import { getRepository } from '@/services';
import { handler, json } from '../../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ boardId: string }> };

export const POST = handler(async (_request, { params }: Ctx) => {
  const { boardId } = await params;
  const board = await getRepository().duplicateBoard(boardId);
  return json(board, 201);
});
