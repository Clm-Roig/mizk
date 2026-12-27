import { Box, Flex, Tag } from '@chakra-ui/react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getNewScore,
  HistoryEntry as HistoryEntryType,
  isAScoreEntry,
  Player,
  ScoreBucket,
  ScoreEntry,
} from '../types';
import getDarkerColor from './getDarkerColor';

type Props = {
  historyEntries: HistoryEntryType[];
};

const BUCKET_LENGTH_IN_MS = 1000 * 60; // 1min

function groupEntriesInCascade(
  entries: ScoreEntry[],
  windowMs: number = BUCKET_LENGTH_IN_MS
): ScoreBucket[] {
  const sorted = entries
    .map((entry) => ({
      entry,
      timestamp: new Date(entry.date).getTime(),
    }))
    .sort((a, b) => a.timestamp - b.timestamp);

  return sorted.reduce<ScoreBucket[]>((buckets, item) => {
    const currentBucket = buckets[buckets.length - 1];
    const lastItem =
      currentBucket?.timestampedEntries[
        currentBucket.timestampedEntries.length - 1
      ];

    if (
      currentBucket &&
      lastItem &&
      item.timestamp - lastItem.timestamp < windowMs
    ) {
      return [
        ...buckets.slice(0, -1),
        {
          ...currentBucket,
          timestampedEntries: [...currentBucket.timestampedEntries, item],
        },
      ];
    }

    return [
      ...buckets,
      {
        key: String(item.timestamp),
        anchorDate: new Date(item.timestamp),
        timestampedEntries: [item],
      },
    ];
  }, []);
}

function HistoryChart({ historyEntries }: Props) {
  const scoreEntries = historyEntries.filter(isAScoreEntry);

  if (scoreEntries.length === 0) {
    return null;
  }

  const players = scoreEntries.reduce(
    (currentPlayers: Player[], scoreEntry) => {
      if (currentPlayers.some((p) => p.name === scoreEntry.player.name)) {
        return currentPlayers;
      }
      return [...currentPlayers, scoreEntry.player];
    },
    []
  );

  const buckets = groupEntriesInCascade(scoreEntries, BUCKET_LENGTH_IN_MS);
  const bucketByKey = new Map(buckets.map((b) => [b.key, b]));

  const rechartsData = buckets.map((bucket) =>
    bucket.timestampedEntries.reduce<Record<string, number | string | null>>(
      (row, { entry }) => ({
        ...row,
        [entry.player.name]: getNewScore(entry),
      }),
      { bucketKey: bucket.key }
    )
  );
  const formatBucketLabel = (bucketKey: string): string => {
    const bucket = bucketByKey.get(bucketKey);
    const date = bucket ? bucket.anchorDate : new Date(Number(bucketKey));
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatAxisTick = (bucketKey: string): string => {
    const bucket = bucketByKey.get(bucketKey);
    const date = bucket ? bucket.anchorDate : new Date(Number(bucketKey));
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const xAxisTicks = buckets
    .filter((bucket, index) => {
      if (index === 0) return true;
      const prev = buckets[index - 1].anchorDate;
      const curr = bucket.anchorDate;
      return (
        curr.getHours() !== prev.getHours() ||
        curr.getMinutes() !== prev.getMinutes()
      );
    })
    .map((b) => b.key);

  const scores = scoreEntries.map((e) => getNewScore(e));
  const minScore = Math.min(...scores);
  const maxScore = Math.max(...scores);
  const padding = Math.max(5, Math.round((maxScore - minScore) * 0.5));
  const yDomain: [number, number] = [
    Math.max(0, minScore - padding),
    maxScore + padding,
  ];

  return (
    <>
      <Flex mb={2} wrap="wrap" gap={2}>
        {players.map((player) => (
          <Tag key={player.name} bg={getDarkerColor(player.color)}>
            {player.name}
          </Tag>
        ))}
      </Flex>
      <Box m="auto" maxWidth={900} height="50vh">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 320, height: 200 }}
        >
          <LineChart
            data={rechartsData}
            margin={{ top: 4, right: 4, bottom: 4, left: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <Tooltip
              labelFormatter={(label) => formatBucketLabel(String(label))}
            />
            <XAxis
              dataKey="bucketKey"
              ticks={xAxisTicks}
              tickFormatter={(value) => formatAxisTick(String(value))}
              padding="gap"
            />
            <YAxis domain={yDomain} width={35} />
            {players.map((player) => (
              <Line
                key={player.name}
                type="linear"
                dataKey={player.name}
                stroke={getDarkerColor(player.color)}
                strokeWidth={2}
                connectNulls
                dot={{
                  fill: getDarkerColor(player.color),
                  strokeWidth: 2,
                  r: 4,
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </>
  );
}

export default HistoryChart;
