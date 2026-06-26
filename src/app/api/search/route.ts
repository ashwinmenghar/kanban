import { getRepository } from '@/services';
import { matchesSearch } from '@/utils/sorting';
import { handler, json } from '../_lib';

export const dynamic = 'force-dynamic';

export interface SearchHit {
  cardId: string;
  boardId: string;
  boardName: string;
  sectionTitle: string;
  title: string;
  archived: boolean;
}

/** Global card search across every board (title + description + labels). */
export const GET = handler(async (request) => {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (q.length < 1) return json<SearchHit[]>([]);

  const repo = getRepository();
  const boards = await repo.listBoards();
  const hydrated = await Promise.all(boards.map((b) => repo.getBoardWithContent(b.id)));

  const hits: SearchHit[] = [];
  for (const board of hydrated) {
    if (!board) continue;
    for (const section of board.sections) {
      for (const card of section.cards) {
        if (matchesSearch(card, q)) {
          hits.push({
            cardId: card.id,
            boardId: board.id,
            boardName: board.name,
            sectionTitle: section.title,
            title: card.title,
            archived: card.archived,
          });
        }
      }
    }
  }
  return json(hits.slice(0, 30));
});
