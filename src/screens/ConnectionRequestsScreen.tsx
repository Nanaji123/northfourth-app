import React, {useCallback} from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../store';
import {
  fetchConnectionRequests,
  acceptRequest,
  declineRequest,
  withdrawRequest,
  ConnectionRequest,
} from '../store/slices/connectionsSlice';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';
import {MainStackParamList} from '../navigation/types';
import {useState} from 'react';

const ConnectionRequestsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useAppDispatch();
  const incoming = useAppSelector(s => s.connections.incoming);
  const sent = useAppSelector(s => s.connections.sent);
  const isLoading = useAppSelector(s => s.connections.isLoading);

  const [activeTab, setActiveTab] = useState<'incoming' | 'sent'>('incoming');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchConnectionRequests());
    }, [dispatch])
  );

  const handleAccept = async (connectionId: string) => {
    setActionLoading(connectionId);
    try {
      await dispatch(acceptRequest(connectionId)).unwrap();
    } catch (_) {}
    setActionLoading(null);
  };

  const handleDecline = async (connectionId: string) => {
    setActionLoading(connectionId);
    try {
      await dispatch(declineRequest(connectionId)).unwrap();
    } catch (_) {}
    setActionLoading(null);
  };

  const handleWithdraw = async (connectionId: string) => {
    setActionLoading(connectionId);
    try {
      await dispatch(withdrawRequest(connectionId)).unwrap();
    } catch (_) {}
    setActionLoading(null);
  };

  const dataToShow: ConnectionRequest[] = activeTab === 'incoming' ? incoming : sent;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Connection Requests</Text>
        <View style={{width: 40}} />
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'incoming' && styles.tabActive]}
          onPress={() => setActiveTab('incoming')}>
          <Text style={[styles.tabText, activeTab === 'incoming' && styles.tabTextActive]}>
            Incoming {incoming.length > 0 ? `(${incoming.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sent' && styles.tabActive]}
          onPress={() => setActiveTab('sent')}>
          <Text style={[styles.tabText, activeTab === 'sent' && styles.tabTextActive]}>
            Sent {sent.length > 0 ? `(${sent.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading requests...</Text>
        </View>
      ) : (
        <FlatList
          data={dataToShow}
          keyExtractor={item => item.connectionId}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons
                name={activeTab === 'incoming' ? 'person-add-outline' : 'paper-plane-outline'}
                size={40}
                color={Colors.textMuted}
              />
              <Text style={styles.emptyText}>
                {activeTab === 'incoming'
                  ? 'No incoming requests right now.'
                  : "You haven't sent any requests yet."}
              </Text>
            </View>
          }
          renderItem={({item}) => {
            const isActioning = actionLoading === item.connectionId;
            return (
              <View style={styles.card}>
                <View style={[styles.avatar, {backgroundColor: item.user.color + '18'}]}>
                  <Text style={[styles.avatarText, {color: item.user.color}]}>
                    {item.user.initials}
                  </Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.user.name}</Text>
                  <View style={[styles.rolePill, {backgroundColor: item.user.color + '15'}]}>
                    <Text style={[styles.roleText, {color: item.user.color}]}>{item.user.role}</Text>
                  </View>
                  {item.user.bio ? (
                    <Text style={styles.bio} numberOfLines={1}>{item.user.bio}</Text>
                  ) : null}
                  {activeTab === 'sent' && (
                    <Text style={styles.pendingLabel}>⏳ Pending</Text>
                  )}
                </View>

                {activeTab === 'incoming' ? (
                  <View style={styles.btns}>
                    <TouchableOpacity
                      style={styles.acceptBtn}
                      disabled={isActioning}
                      onPress={() => handleAccept(item.connectionId)}>
                      {isActioning
                        ? <ActivityIndicator size="small" color={Colors.white} />
                        : <Text style={styles.acceptText}>Accept</Text>
                      }
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.declineBtn}
                      disabled={isActioning}
                      onPress={() => handleDecline(item.connectionId)}>
                      <Ionicons name="close" size={20} color={Colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.withdrawBtn}
                    disabled={isActioning}
                    onPress={() => handleWithdraw(item.connectionId)}>
                    {isActioning
                      ? <ActivityIndicator size="small" color={Colors.textSecondary} />
                      : <Text style={styles.withdrawText}>Withdraw</Text>
                    }
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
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
  },
  backBtn: {width: 40, height: 40, alignItems: 'center', justifyContent: 'center'},
  title: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    padding: 4,
    marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  tab: {flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderRadius: BorderRadius.md},
  tabActive: {
    backgroundColor: Colors.white,
    shadowColor: Colors.shadow,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1, shadowRadius: 2, elevation: 2,
  },
  tabText: {fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium as any},
  tabTextActive: {color: Colors.textPrimary, fontWeight: FontWeight.bold as any},
  loadingWrap: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm},
  loadingText: {fontSize: FontSize.sm, color: Colors.textMuted},
  listContent: {paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xl},
  emptyBox: {alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: Spacing.md},
  emptyText: {fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center'},
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl, padding: Spacing.md, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
    shadowColor: Colors.shadow, shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  avatar: {width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  avatarText: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any},
  info: {flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm},
  name: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: 2},
  rolePill: {alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginBottom: 4},
  roleText: {fontSize: 10, fontWeight: FontWeight.bold as any},
  bio: {fontSize: FontSize.xs, color: Colors.textMuted},
  pendingLabel: {fontSize: FontSize.xs, color: Colors.warning, fontWeight: FontWeight.medium as any, marginTop: 2},
  btns: {flexDirection: 'row', gap: Spacing.sm, alignItems: 'center'},
  acceptBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, minWidth: 70, alignItems: 'center',
  },
  acceptText: {color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.bold as any},
  declineBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  withdrawBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.backgroundCard,
    minWidth: 80, alignItems: 'center',
  },
  withdrawText: {fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.semibold as any},
});

export default ConnectionRequestsScreen;
