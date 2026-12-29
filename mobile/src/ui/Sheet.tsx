import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '../i18n';
import { RADIUS, usePalette } from './theme';
import { useLayout } from './useLayout';

interface SheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Panneau qui monte du bas de l'écran, ou s'ouvre au milieu d'une tablette. Un toucher sur le fond assombri le ferme. */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { lying, tablet } = useLayout();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      // Sans cela, iOS redresse le panneau en portrait quand le téléphone est couché.
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
    >
      <KeyboardAvoidingView style={[styles.root, tablet && styles.middle]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable
          accessibilityLabel={t.common.close}
          style={[StyleSheet.absoluteFill, { backgroundColor: p.overlay }]}
          onPress={onClose}
        />
        <Animated.View
          entering={SlideInDown.duration(240)}
          style={[styles.panel, lying && styles.panelWide, tablet && styles.dialog, { backgroundColor: p.surface, borderColor: p.border }]}
        >
          {!tablet && <View style={[styles.grabber, { backgroundColor: p.border }]} />}
          <Text accessibilityRole="header" style={[styles.title, lying && styles.titleWide, { color: p.textStrong }]} numberOfLines={1}>
            {title}
          </Text>
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.content, { paddingBottom: (tablet ? 8 : insets.bottom) + 16 }]}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    maxHeight: '88%',
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  panelWide: { maxHeight: '96%', width: '84%', maxWidth: 720, alignSelf: 'center' },
  middle: { justifyContent: 'center' },
  dialog: { width: 680, maxWidth: '92%', alignSelf: 'center', borderRadius: RADIUS.lg, paddingTop: 20 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', paddingHorizontal: 20, marginBottom: 16 },
  titleWide: { fontSize: 18, marginTop: -6, marginBottom: 8 },
  content: { paddingHorizontal: 20, gap: 18 },
});
