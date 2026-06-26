import { getRepository } from '@/services';
import { updateBoardSchema } from '@/lib/validation';
import { ApiError, handler, json, parse } from '../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ boardId: string }> };

export const GET = handler(async (request, { params }: Ctx) => {
  const { boardId } = await params;
  const url = new URL(request.url);
  const repo = getRepository();

  if (url.searchParams.get('content') === '1') {
    const board = await repo.getBoardWithContent(boardId);
    if (!board) throw new ApiError('Board not found', 404);
    return json(board);
  }

  const board = await repo.getBoard(boardId);
  if (!board) throw new ApiError('Board not found', 404);
  return json(board);
});

export const PATCH = handler(async (request, { params }: Ctx) => {
  const { boardId } = await params;
  const input = await parse(request, updateBoardSchema);
  const board = await getRepository().updateBoard(boardId, input);
  return json(board);
});

export const DELETE = handler(async (_request, { params }: Ctx) => {
  const { boardId } = await params;
  await getRepository().deleteBoard(boardId);
  return new Response(null, { status: 204 });
});
