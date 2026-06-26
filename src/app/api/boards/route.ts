import { getRepository } from '@/services';
import { createBoardSchema } from '@/lib/validation';
import { handler, json, parse } from '../_lib';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const boards = await getRepository().listBoards();
  return json(boards);
});

export const POST = handler(async (request) => {
  const input = await parse(request, createBoardSchema);
  const board = await getRepository().createBoard(input);
  return json(board, 201);
});
