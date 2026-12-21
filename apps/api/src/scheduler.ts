import { Injectable } from '@nestjs/common';
import { fsrs, createEmptyCard, Rating, type Card } from 'ts-fsrs';
const grades = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const;
@Injectable()
export class FsrsScheduler {
  private readonly scheduler = fsrs({ enable_fuzz: false });
  review(memory: string | null | undefined, rating: number, now = new Date()) {
    const previous: Card = memory
      ? JSON.parse(memory, (key, value) =>
          ['due', 'last_review'].includes(key) && value
            ? new Date(value)
            : value
        )
      : createEmptyCard(now);
    const { card } = this.scheduler.repeat(previous, now)[grades[rating]];
    return {
      memory: JSON.stringify(card),
      days: card.scheduled_days,
      due: card.due,
    };
  }
}
