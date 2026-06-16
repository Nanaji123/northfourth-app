import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {Colors} from '../../theme/colors';
import {FontSize, FontWeight} from '../../theme/typography';
import {BorderRadius, Spacing} from '../../theme/spacing';

const TABS = ['All', 'Following', 'Suggested'];
const CONNECTIONS = [
  {id: '1', name: 'Emma Watson', role: 'Product Designer', initials: 'EW', color: Colors.primary, bg: Colors.primaryLight, mutual: 12},
  {id: '2', name: 'James Park', role: 'Software Engineer', initials: 'JP', color: Colors.accent, bg: Colors.accentLight, mutual: 5},
  {id: '3', name: 'Priya Nair', role: 'Data Scientist', initials: 'PN', color: Colors.success, bg: Colors.successLight, mutual: 8},
  {id: '4', name: 'Carlos Diaz', role: 'UX Researcher', initials: 'CD', color: Colors.warning, bg: Colors.warningLight, mutual: 3},
  {id: '5', name: 'Yuki Tanaka', role: 'ML Engineer', initials: 'YT', color: Colors.info, bg: Colors.infoLight, mutual: 21},
];

const ConnectionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('All');
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  const toggleFollow = (id: string) => {
    setFollowing(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered = CONNECTIONS.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Connections</Text>
        </View>
        <TouchableOpacity style={styles.inviteBtn}>
          <Ionicons name="person-add-outline" size={16} color={Colors.primary} />
          <Text style={styles.inviteText}>Invite</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search people..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[{val: '248', label: 'Connections', icon: 'people'}, {val: '1.2K', label: 'Followers', icon: 'person'}, {val: '192', label: 'Following', icon: 'person-add'}].map(s => (
          <View key={s.label} style={styles.statCard}>
            <Ionicons name={s.icon} size={18} color={Colors.primary} />
            <Text style={styles.statValue}>{s.val}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Tabs */}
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <Text style={styles.sectionLabel}>People you may know</Text>
        {filtered.map(person => (
          <View key={person.id} style={styles.personCard}>
            <View style={[styles.avatar, {backgroundColor: person.bg}]}>
              <Text style={[styles.avatarText, {color: person.color}]}>{person.initials}</Text>
            </View>
            <View style={styles.personInfo}>
              <Text style={styles.personName}>{person.name}</Text>
              <Text style={styles.personRole}>{person.role}</Text>
              <View style={styles.mutualRow}>
                <Ionicons name="people-outline" size={11} color={Colors.textMuted} />
                <Text style={styles.mutualText}>{person.mutual} mutual</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.followBtn, following.has(person.id) && styles.followBtnActive]}
              onPress={() => toggleFollow(person.id)}
              activeOpacity={0.8}>
              <Ionicons
                name={following.has(person.id) ? 'checkmark' : 'add'}
                size={18}
                color={following.has(person.id) ? Colors.white : Colors.primary}
              />
            </TouchableOpacity>
          </View>
        ))}
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No results for "{search}"</Text>
          </View>
        )}
        <View style={{height: Spacing['3xl']}} />
      </ScrollView>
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
    paddingBottom: Spacing.base,
  },
  title: {fontSize: FontSize['2xl'], fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  headerLeft: {flexDirection: 'row', alignItems: 'center', gap: Spacing.sm},
  backBtn: {paddingRight: Spacing.xs},
  inviteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  inviteText: {color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any},
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    marginHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  searchInput: {flex: 1, color: Colors.textPrimary, fontSize: FontSize.base, padding: 0},
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  statValue: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  statLabel: {fontSize: 10, color: Colors.textMuted},
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tab: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.backgroundCard,
  },
  tabActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  tabText: {color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium as any},
  tabTextActive: {color: Colors.white},
  list: {paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm},
  sectionLabel: {fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.semibold as any, marginBottom: Spacing.md, letterSpacing: 0.3},
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  avatar: {width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  avatarText: {fontWeight: FontWeight.bold as any, fontSize: FontSize.base},
  personInfo: {flex: 1},
  personName: {color: Colors.textPrimary, fontWeight: FontWeight.semibold as any, fontSize: FontSize.sm},
  personRole: {color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2},
  mutualRow: {flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4},
  mutualText: {color: Colors.textMuted, fontSize: 11},
  followBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followBtnActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  empty: {alignItems: 'center', paddingVertical: Spacing['3xl'], gap: Spacing.base},
  emptyText: {color: Colors.textMuted, fontSize: FontSize.base},
});

export default ConnectionsScreen;
