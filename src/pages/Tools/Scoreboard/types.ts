export type Player = {
  color: string;
  name: string;
  score: number;
};

export type HistoryEntry = {
  date: Date;
  id: string;
};

export type ScoreChange = {
  addedScore: number;
  player: Player;
  previousScore: number;
} & HistoryEntry;

export type ScoreSet = {
  newScore: number;
  player: Player;
  previousScore: number;
} & HistoryEntry;

export type ScoreEntry = ScoreSet | ScoreChange;

export type HistoryEvent = {
  message: string;
} & HistoryEntry;

export type TimestampedScoreEntry = {
  entry: ScoreEntry;
  timestamp: number;
};

export type ScoreBucket = {
  key: string;
  anchorDate: Date;
  timestampedEntries: TimestampedScoreEntry[];
};

export function isAScoreChange(
  historyEntry: HistoryEntry
): historyEntry is ScoreChange {
  return (
    !!(historyEntry as any)?.player?.name && !!(historyEntry as any)?.addedScore
  );
}

export function isAScoreSet(
  historyEntry: HistoryEntry
): historyEntry is ScoreSet {
  const newScore = (historyEntry as any)?.newScore;
  return (
    !!(historyEntry as any)?.player?.name &&
    newScore !== undefined &&
    newScore !== null &&
    !Number.isNaN(newScore)
  );
}

export function isAScoreEntry(
  historyEntry: HistoryEntry
): historyEntry is ScoreEntry {
  return isAScoreChange(historyEntry) || isAScoreSet(historyEntry);
}

export function isHistoryEvent(
  historyEntry: HistoryEntry
): historyEntry is HistoryEvent {
  return !!(historyEntry as any)?.message;
}

export function getNewScore(scoreEntry: ScoreEntry) {
  if (isAScoreChange(scoreEntry)) {
    return scoreEntry.previousScore + scoreEntry.addedScore;
  }
  return scoreEntry.newScore;
}
