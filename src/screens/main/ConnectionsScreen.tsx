import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../../store';
import {fetchMyConnections} from '../../store/slices/connectionsSlice';
import {sendConnectRequest} from '../../store/slices/nearbySlice';
import {backendApi} from '../../api/backend';
import {Colors} from '../../theme/colors';
import {FontSize, FontWeight} from '../../theme/typography';
import {BorderRadius, Spacing} from '../../theme/spacing';

const TABS = ['My Connections', 'Suggested'];

const ConnectionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const myConnections = useAppSelector(s => s.connections.myConnections);
  const isLoading = useAppSelector(s => s.connections.isLoading);

  const [activeTab, setActiveTab] = useState('My Connections');
  const [search, setSearch] = useState('');
  const [suggested, setSuggested] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchMyConnections());
      loadSuggested();
    }, [dispatch])
  );

  const loadSuggested = async () => {
    try {
      const data = await backendApi.getSuggestedUsers();
      setSuggested(data);
    } catch (_) {}
  };

  const handleSearch = async (text: string) => {
    setSearch(text);
    if (text.length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const data = await backendApi.searchUsers(text);
      setSearchResults(data);
    } catch (_) {
      setSearchResults([]);
    }
    setIsSearching(false);
  };

  const handleSendRequest = async (userId: string) => {
    try {
      await dispatch(sendConnectRequest(userId)).unwrap();
      setSentIds(prev => new Set([...prev, userId]));
    } catch (_) {}
  };

  const handleMessage = async (item: any) => {
    try {
      // Ensure we have the user ID and not the connection ID
      const userId = item.id;
      if (!userId) return;

      const { initiateConversation } = require('../../store/slices/chatSlice');
      const result = await dispatch(initiateConversation(userId)).unwrap();
      navigation.navigate('ChatDetail' as any, {
        chatId: result.id,
        userName: item.name,
        userRole: item.role,
        initials: item.initials || (item.name || 'U').substring(0, 2).toUpperCase(),
        color: item.color || '#3498db',
      });
    } catch (e) {
      console.log('Error opening chat', e);
    }
  };

  const displayList = search.length >= 2 ? searchResults : activeTab === 'My Connections' ? myConnections : suggested;

  const renderPerson = ({item}: {item: any}) => {
    const isMyConnection = activeTab === 'My Connections' && !search;
    const requestSent = sentIds.has(item.id || item.connectionId);

    return (
      <TouchableOpacity 
        style={styles.personCard}
        activeOpacity={0.7}
        onPress={() => handleMessage(item)}>
        <View style={[styles.avatar, {backgroundColor: (item.color || '#3498db') + '18'}]}>
          <Text style={[styles.avatarText, {color: item.color || '#3498db'}]}>
            {item.initials || (item.name || 'U').substring(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={styles.personInfo}>
          <Text style={styles.personName}>{item.name}</Text>
          <Text style={styles.personRole}>{item.role}</Text>
          {item.bio ? <Text style={styles.personBio} numberOfLines={1}>{item.bio}</Text> : null}
        </View>
        {isMyConnection ? (
          <View style={styles.connectedChip}>
            <Ionicons name="checkmark" size={14} color={Colors.success} />
            <Text style={styles.connectedText}>Connected</Text>
          </View>
        ) : requestSent ? (
          <View style={styles.sentChip}>
            <Ionicons name="time-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.sentText}>Sent</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.connectBtn}
            onPress={() => handleSendRequest(item.id)}
            activeOpacity={0.8}>
            <Ionicons name="person-add-outline" size={16} color={Colors.white} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>People</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search people by name or role..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={handleSearch}
        />
        {isSearching && <ActivityIndicator size="small" color={Colors.primary} />}
        {search.length > 0 && !isSearching && (
          <TouchableOpacity onPress={() => { setSearch(''); setSearchResults([]); }}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          {val: String(myConnections.length), label: 'Connections', icon: 'people'},
          {val: '—', label: 'Followers', icon: 'person'},
          {val: '—', label: 'Following', icon: 'person-add'},
        ].map(s => (
          <View key={s.label} style={styles.statCard}>
            <Ionicons name={s.icon} size={18} color={Colors.primary} />
            <Text style={styles.statValue}>{s.val}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Tabs — only when not searching */}
      {search.length < 2 && (
        <View style={styles.tabs}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {search.length >= 2 && (
        <Text style={styles.sectionLabel}>Search results for "{search}"</Text>
      )}

      {isLoading && myConnections.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={displayList}
          keyExtractor={(item, idx) => (item.connectionId || item.id || String(idx))}
          contentContainerStyle={styles.list}
          renderItem={renderPerson}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                {search.length >= 2 ? `No results for "${search}"` :
                 activeTab === 'My Connections' ? 'No connections yet.\nConnect with nearby developers!' :
                 'Loading suggestions...'}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.base,
  },
  title: {fontSize: FontSize['2xl'], fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  headerLeft: {flexDirection: 'row', alignItems: 'center', gap: Spacing.sm},
  backBtn: {paddingRight: Spacing.xs},
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    marginHorizontal: Spacing.xl, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md, paddingHorizontal: Spacing.base,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
    gap: Spacing.sm, marginBottom: Spacing.base,
  },
  searchInput: {flex: 1, color: Colors.textPrimary, fontSize: FontSize.base, padding: 0},
  statsRow: {flexDirection: 'row', marginHorizontal: Spacing.xl, gap: Spacing.md, marginBottom: Spacing.base},
  statCard: {
    flex: 1, backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.md,
    padding: Spacing.md, alignItems: 'center', gap: 3,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  statValue: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  statLabel: {fontSize: 10, color: Colors.textMuted},
  tabs: {flexDirection: 'row', paddingHorizontal: Spacing.xl, gap: Spacing.sm, marginBottom: Spacing.sm},
  tab: {
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.full, borderWidth: 1,
    borderColor: Colors.surfaceBorder, backgroundColor: Colors.backgroundCard,
  },
  tabActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  tabText: {color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium as any},
  tabTextActive: {color: Colors.white},
  sectionLabel: {fontSize: FontSize.sm, color: Colors.textMuted, paddingHorizontal: Spacing.xl, marginBottom: Spacing.sm},
  centered: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm},
  loadingText: {fontSize: FontSize.sm, color: Colors.textMuted},
  list: {paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: 100},
  personCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg, padding: Spacing.base, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.surfaceBorder, gap: Spacing.md,
    shadowColor: Colors.shadow, shadowOffset: {width: 0, height: 1}, shadowOpacity: 1, shadowRadius: 4, elevation: 1,
  },
  avatar: {width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  avatarText: {fontWeight: FontWeight.bold as any, fontSize: FontSize.base},
  personInfo: {flex: 1},
  personName: {color: Colors.textPrimary, fontWeight: FontWeight.semibold as any, fontSize: FontSize.sm},
  personRole: {color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2},
  personBio: {color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2},
  connectBtn: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  connectedChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.successLight, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  connectedText: {fontSize: 11, color: Colors.success, fontWeight: FontWeight.semibold as any},
  sentChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.backgroundCard, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  sentText: {fontSize: 11, color: Colors.textMuted, fontWeight: FontWeight.medium as any},
  empty: {alignItems: 'center', paddingVertical: Spacing['3xl'], gap: Spacing.base},
  emptyText: {color: Colors.textMuted, fontSize: FontSize.base, textAlign: 'center'},
});

export default ConnectionsScreen;
