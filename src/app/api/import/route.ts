import { getRepository } from '@/services';
import { importBoardSchema } from '@/lib/validation';
import { handler, json, parse } from '../_lib';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request) => {
  const data = await parse(request, importBoardSchema);
  const board = await getRepository().importBoard(data);
  return json(board, 201);
});
