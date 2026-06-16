import React from 'react';
import {View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';

const MOCK_NOTIFS = [
  {id: '1', type: 'like', text: 'Arjun Sharma liked your post.', time: '2m ago', icon: 'heart', color: Colors.error},
  {id: '2', type: 'comment', text: 'Priya Mehta commented: "Absolutely agree with this!"', time: '1h ago', icon: 'chatbubble', color: Colors.primary},
  {id: '3', type: 'connect', text: 'Rahul Dev sent you a connection request.', time: '3h ago', icon: 'person-add', color: Colors.success},
];

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={{width: 40}} />
      </View>

      <FlatList
        data={MOCK_NOTIFS}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({item}) => (
          <TouchableOpacity style={styles.card} activeOpacity={0.7}>
            <View style={[styles.iconWrap, {backgroundColor: item.color + '15'}]}>
              <Ionicons name={item.icon} size={20} color={item.color} />
            </View>
            <View style={styles.info}>
              <Text style={styles.text}>{item.text}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
            {item.type === 'connect' && (
              <TouchableOpacity style={styles.actionBtn}>
                <Text style={styles.actionText}>View</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  backBtn: {width: 40, height: 40, alignItems: 'center', justifyContent: 'center'},
  title: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  listContent: {padding: Spacing.xl, gap: Spacing.md},
  card: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.backgroundCard, padding: Spacing.base,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  iconWrap: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
  info: {flex: 1},
  text: {fontSize: FontSize.sm, color: Colors.textPrimary, marginBottom: 4, lineHeight: FontSize.sm * 1.4},
  time: {fontSize: FontSize.xs, color: Colors.textMuted},
  actionBtn: {backgroundColor: Colors.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16},
  actionText: {color: Colors.primary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold as any},
});

export default NotificationsScreen;
