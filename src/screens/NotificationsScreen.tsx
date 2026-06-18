import React, {useCallback} from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../store';
import {fetchNotifications, markAllRead} from '../store/slices/notificationsSlice';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const notifications = useAppSelector(s => s.notifications.notifications);
  const unreadCount = useAppSelector(s => s.notifications.unreadCount);
  const isLoading = useAppSelector(s => s.notifications.isLoading);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchNotifications());
    }, [dispatch])
  );

  const handleMarkAllRead = () => {
    dispatch(markAllRead());
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={handleMarkAllRead} style={styles.markReadBtn}>
            <Text style={styles.markReadText}>Mark all read</Text>
          </TouchableOpacity>
        ) : (
          <View style={{width: 80}} />
        )}
      </View>

      {isLoading && notifications.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="notifications-off-outline" size={40} color={Colors.textMuted} />
          <Text style={styles.emptyText}>No notifications yet</Text>
          <Text style={styles.emptySub}>You'll be notified about likes, comments, and connection requests</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({item}) => (
            <TouchableOpacity
              style={[styles.card, !item.isRead && styles.cardUnread]}
              activeOpacity={0.7}>
              {!item.isRead && <View style={styles.unreadDot} />}
              <View style={[styles.iconWrap, {backgroundColor: item.color + '15'}]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <View style={styles.info}>
                <Text style={[styles.text, !item.isRead && styles.textUnread]}>
                  {item.text}
                </Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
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
  headerCenter: {flexDirection: 'row', alignItems: 'center', gap: Spacing.sm},
  title: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  unreadBadge: {
    backgroundColor: Colors.error, borderRadius: 10,
    paddingHorizontal: 6, paddingVertical: 2, minWidth: 20, alignItems: 'center',
  },
  unreadBadgeText: {color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold as any},
  markReadBtn: {paddingVertical: 4},
  markReadText: {fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold as any},
  centered: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, padding: Spacing['2xl']},
  loadingText: {fontSize: FontSize.sm, color: Colors.textMuted},
  emptyText: {fontSize: FontSize.base, fontWeight: FontWeight.semibold as any, color: Colors.textPrimary},
  emptySub: {fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center'},
  listContent: {padding: Spacing.xl, gap: Spacing.sm},
  card: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.backgroundCard, padding: Spacing.base,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.surfaceBorder,
    position: 'relative',
  },
  cardUnread: {backgroundColor: Colors.primaryLight + '80', borderColor: Colors.primary + '30'},
  unreadDot: {
    position: 'absolute', top: Spacing.md, right: Spacing.md,
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary,
  },
  iconWrap: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0},
  info: {flex: 1},
  text: {fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4, lineHeight: FontSize.sm * 1.4},
  textUnread: {color: Colors.textPrimary, fontWeight: FontWeight.medium as any},
  time: {fontSize: FontSize.xs, color: Colors.textMuted},
});

export default NotificationsScreen;
