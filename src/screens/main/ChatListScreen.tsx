import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  TextInput,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppSelector, useAppDispatch} from '../../store';
import {markRead, fetchConversations} from '../../store/slices/chatSlice';
import {MainStackParamList, ChatConversation} from '../../navigation/types';
import {Colors} from '../../theme/colors';
import {FontSize, FontWeight} from '../../theme/typography';
import {BorderRadius, Spacing} from '../../theme/spacing';

type NavProp = NativeStackNavigationProp<MainStackParamList>;

const ChatListScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const conversations = useAppSelector(s => s.chat.conversations);
  const totalUnread = conversations.reduce((acc, c) => acc + c.unread, 0);
  const loading = useAppSelector(s => s.chat.loading);

  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      dispatch(fetchConversations());
    });
    return unsubscribe;
  }, [navigation, dispatch]);
  
  const filteredConversations = conversations.filter(c => 
    c.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openChat = (c: ChatConversation) => {
    dispatch(markRead(c.id));
    navigation.navigate('ChatDetail', {
      chatId: c.id,
      userName: c.userName,
      userRole: c.userRole,
      initials: c.initials,
      color: c.color,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Messages</Text>
          {totalUnread > 0 && (
            <Text style={styles.unreadHint}>{totalUnread} unread message{totalUnread > 1 ? 's' : ''}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.editBtn}>
          <Ionicons name="create-outline" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search messages"
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="chatbubbles-outline" size={48} color={Colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptySubtitle}>
            Connect with nearby developers to start a conversation
          </Text>
          <TouchableOpacity
            style={styles.findBtn}
            onPress={() => navigation.navigate('Nearby' as any)}>
            <Ionicons name="locate-outline" size={16} color={Colors.white} />
            <Text style={styles.findBtnText}>Find Nearby Devs</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredConversations}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onRefresh={() => dispatch(fetchConversations())}
          refreshing={loading}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.chatItem}
              onPress={() => openChat(item)}
              activeOpacity={0.7}>
              {/* Avatar */}
              <View style={styles.avatarWrap}>
                <View style={[styles.avatar, {backgroundColor: item.color + '18'}]}>
                  <Text style={[styles.avatarText, {color: item.color}]}>{item.initials}</Text>
                </View>
                <View style={[styles.onlineDot, {backgroundColor: Colors.success}]} />
              </View>

              {/* Info */}
              <View style={styles.chatInfo}>
                <View style={styles.topRow}>
                  <Text style={[styles.chatName, item.unread > 0 && styles.chatNameUnread]}>
                    {item.userName}
                  </Text>
                  <Text style={[styles.timeText, item.unread > 0 && styles.timeUnread]}>
                    {item.lastMessageTime}
                  </Text>
                </View>
                <View style={styles.roleRow}>
                  <View style={[styles.rolePill, {backgroundColor: item.color + '15'}]}>
                    <Text style={[styles.roleText, {color: item.color}]}>{item.userRole}</Text>
                  </View>
                </View>
                <View style={styles.bottomRow}>
                  <Text
                    style={[styles.lastMsg, item.unread > 0 && styles.lastMsgUnread]}
                    numberOfLines={1}>
                    {item.lastMessage}
                  </Text>
                  {item.unread > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadCount}>{item.unread}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Connections' as any)}>
        <Ionicons name="people" size={24} color={Colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  title: {fontSize: FontSize['2xl'], fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  unreadHint: {fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.medium as any, marginTop: 2},
  editBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    marginHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.base,
    paddingVertical: Spacing.md,
  },
  listContent: {paddingHorizontal: Spacing.xl, paddingBottom: 100},
  separator: {height: 1, backgroundColor: Colors.divider},
  chatItem: {
    flexDirection: 'row',
    paddingVertical: Spacing.base,
    gap: Spacing.md,
    alignItems: 'center',
  },
  avatarWrap: {position: 'relative'},
  avatar: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any},
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: 13, height: 13, borderRadius: 7,
    borderWidth: 2, borderColor: Colors.white,
  },
  chatInfo: {flex: 1},
  topRow: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2},
  chatName: {fontSize: FontSize.sm, fontWeight: FontWeight.medium as any, color: Colors.textPrimary},
  chatNameUnread: {fontWeight: FontWeight.bold as any},
  timeText: {fontSize: FontSize.xs, color: Colors.textMuted},
  timeUnread: {color: Colors.primary, fontWeight: FontWeight.semibold as any},
  roleRow: {marginBottom: 4},
  rolePill: {alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4},
  roleText: {fontSize: 10, fontWeight: FontWeight.semibold as any},
  bottomRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  lastMsg: {flex: 1, fontSize: FontSize.sm, color: Colors.textMuted},
  lastMsgUnread: {color: Colors.textPrimary, fontWeight: FontWeight.medium as any},
  unreadBadge: {
    minWidth: 20, height: 20, borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadCount: {color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold as any},
  emptyState: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['2xl']},
  emptyIcon: {
    width: 88, height: 88, borderRadius: 28,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  emptyTitle: {fontSize: FontSize.xl, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: Spacing.sm},
  emptySubtitle: {fontSize: FontSize.base, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xl},
  findBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg, paddingVertical: 13, paddingHorizontal: Spacing.xl,
    shadowColor: Colors.primary, shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 6,
  },
  findBtnText: {color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.semibold as any},
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 10,
  },
});

export default ChatListScreen;
