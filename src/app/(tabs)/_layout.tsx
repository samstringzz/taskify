import { StyleSheet, View } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { VoiceFab } from '@/components/VoiceFab';

export default function TabLayout() {
  return (
    <View style={styles.container}>
      <AppTabs />
      <VoiceFab />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
