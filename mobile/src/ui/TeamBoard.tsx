import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { boardLayout } from '../core/board';
import { isWinner, stepOf } from '../core/options';
import { otherTeamsMax, type Counter, type Team } from '../core/shared';
import { t } from '../i18n';
import { usePrefs } from '../state/prefs';
import { TeamZone } from './TeamZone';
import { usePalette } from './theme';
import { useLayout } from './useLayout';

interface TeamBoardProps {
  counter: Counter;
  leaderId: string | undefined;
  onPress: (team: Team) => void;
  onMinus: (team: Team) => void;
  onEdit: (team: Team) => void;
  onServe: (team: Team) => void;
  onDelete: (team: Team) => void;
}

export function TeamBoard({ counter, leaderId, onPress, onMinus, onEdit, onServe, onDelete }: TeamBoardProps) {
  const p = usePalette();
  // À deux, la zone du haut peut être tournée vers l'adversaire assis en face.
  const faceToFace = usePrefs().faceToFace && counter.teams.length === 2;

  const shape = useLayout();

  if (!counter.teams.length) {
    return (
      <View style={styles.empty}>
        <Text style={[styles.emptyText, { color: p.textMuted }]}>{t.game.emptyBoard}</Text>
      </View>
    );
  }

  const zone = (team: Team, variant: 'tile' | 'row') => (
    <TeamZone
      key={team.id}
      team={team}
      mode={counter.mode}
      variant={variant}
      isLeader={team.id === leaderId}
      isWinner={isWinner(counter, team)}
      isServing={counter.servingTeamId === team.id}
      otherPoints={otherTeamsMax(counter.teams, team, 'points')}
      step={stepOf(counter)}
      flipped={faceToFace && team.id === counter.teams[0].id}
      onPress={() => onPress(team)}
      onMinus={() => onMinus(team)}
      onEdit={() => onEdit(team)}
      onServe={() => onServe(team)}
      onDelete={() => onDelete(team)}
    />
  );

  // Face à face, les zones restent l'une au-dessus de l'autre : les deux joueurs se font face de chaque côté du téléphone.
  const layout = boardLayout(counter.teams, faceToFace ? undefined : shape);
  if (layout.kind === 'list') {
    return (
      <ScrollView style={styles.board} contentContainerStyle={styles.list}>
        {layout.rows.map(row => (
          <View key={row[0].id} style={styles.listRow}>
            {row.map(team => (
              <View key={team.id} style={styles.listCell}>
                {zone(team, 'row')}
              </View>
            ))}
            {/* Une dernière équipe seule garde la largeur des autres. */}
            {row.length < layout.rows[0].length && <View style={styles.listCell} />}
          </View>
        ))}
      </ScrollView>
    );
  }
  return (
    <View style={[styles.board, styles.tiles]}>
      {layout.rows.map(row => (
        <View key={row[0].id} style={styles.tileRow}>
          {row.map(team => zone(team, 'tile'))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, paddingHorizontal: 8 },
  tiles: { gap: 2 },
  tileRow: { flex: 1, flexDirection: 'row', gap: 2 },
  list: { gap: 2, paddingBottom: 8 },
  listRow: { flexDirection: 'row', gap: 2 },
  listCell: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyText: { fontSize: 16, textAlign: 'center' },
});
