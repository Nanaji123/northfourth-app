import React, {useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../../store';
import {logoutUser} from '../../store/slices/authSlice';
import {fetchMyProfile} from '../../store/slices/profileSlice';
import {MainStackParamList} from '../../navigation/types';
import {Colors} from '../../theme/colors';
import {FontSize, FontWeight} from '../../theme/typography';
import {BorderRadius, Spacing} from '../../theme/spacing';

const MENU = [
  {icon: 'person-outline', label: 'Edit Profile', color: Colors.primary, bg: Colors.primaryLight, route: 'EditProfile'},
  {icon: 'notifications-outline', label: 'Notifications', color: Colors.info, bg: Colors.infoLight, route: 'Notifications'},
  {icon: 'lock-closed-outline', label: 'Privacy & Security', color: Colors.warning, bg: Colors.warningLight, route: 'PrivacySecurity'},
  {icon: 'color-palette-outline', label: 'Appearance', color: Colors.accent, bg: Colors.accentLight, route: 'Appearance'},
  {icon: 'phone-portrait-outline', label: 'Connected Apps', color: Colors.success, bg: Colors.successLight, route: 'ConnectedApps'},
  {icon: 'help-circle-outline', label: 'Help & Support', color: Colors.textSecondary, bg: Colors.backgroundElevated, route: 'HelpSupport'},
  {icon: 'star-outline', label: 'Rate the App', color: Colors.warning, bg: Colors.warningLight},
];

const BADGES = [
  {icon: 'star', label: 'Top Creator', color: Colors.warning},
  {icon: 'flame', label: '30-Day Streak', color: Colors.error},
  {icon: 'people', label: 'Connector', color: Colors.info},
  {icon: 'trophy', label: 'Goal Crusher', color: Colors.success},
];

const formatCount = (n: number): string => {
  if (n >= 1000) { return `${(n / 1000).toFixed(1)}K`; }
  return String(n);
};

const ProfileScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const user = useAppSelector(state => state.auth.user);
  const profile = useAppSelector(state => state.profile.data);
  const isLoading = useAppSelector(state => state.profile.isLoading);

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? 'U';

  // Reload profile every time this tab comes into focus
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchMyProfile());
    }, [dispatch])
  );

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Sign Out', style: 'destructive', onPress: () => dispatch(logoutUser())},
    ]);
  };

  const stats = [
    {val: profile ? formatCount(profile.followersCount) : '—', label: 'Followers'},
    {val: profile ? formatCount(profile.followingCount) : '—', label: 'Following'},
    {val: profile ? formatCount(profile.postsCount) : '—', label: 'Posts'},
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Photo */}
        <View style={styles.coverPhoto}>
          <View style={styles.header}>
            <Text style={styles.title}>Profile</Text>
            <TouchableOpacity style={styles.settingsBtn}>
              <Ionicons name="settings-outline" size={22} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile hero */}
        <View style={styles.heroCard}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>{initial}</Text>
            </View>
            <TouchableOpacity style={styles.editAvatarBtn}>
              <Ionicons name="camera" size={14} color={Colors.white} />
            </TouchableOpacity>
          </View>

          <Text style={styles.name}>{user?.name ?? 'User'}</Text>
          <Text style={styles.email}>{user?.email ?? ''}</Text>

          {isLoading && !profile ? (
            <ActivityIndicator size="small" color={Colors.primary} style={{marginVertical: Spacing.md}} />
          ) : (
            <>
              {profile?.role ? (
                <View style={styles.rolePill}>
                  <Text style={styles.rolePillText}>{profile.role}</Text>
                </View>
              ) : null}
              <Text style={styles.bio} numberOfLines={3}>
                {profile?.bio || 'Building the future, one connection at a time 🌍'}
              </Text>
              {/* Skills */}
              {profile?.skills && profile.skills.length > 0 && (
                <View style={styles.skillsRow}>
                  {profile.skills.slice(0, 5).map(s => (
                    <View key={s} style={styles.skillChip}>
                      <Text style={styles.skillText}>{s}</Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {/* Stats */}
          <View style={styles.statsRow}>
            {stats.map(s => (
              <TouchableOpacity
                key={s.label}
                style={styles.statItem}
                activeOpacity={0.8}
                onPress={() => s.label !== 'Posts' && navigation.navigate('Connections' as any)}>
                <Text style={styles.statVal}>{s.val}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Links */}
          {(profile?.githubUrl || profile?.linkedinUrl) && (
            <View style={styles.linksRow}>
              {profile?.githubUrl ? (
                <View style={styles.linkChip}>
                  <Ionicons name="logo-github" size={14} color={Colors.textSecondary} />
                  <Text style={styles.linkText} numberOfLines={1}>{profile.githubUrl.replace('https://', '')}</Text>
                </View>
              ) : null}
              {profile?.linkedinUrl ? (
                <View style={styles.linkChip}>
                  <Ionicons name="logo-linkedin" size={14} color={Colors.info} />
                  <Text style={styles.linkText} numberOfLines={1}>{profile.linkedinUrl.replace('https://', '')}</Text>
                </View>
              ) : null}
            </View>
          )}

          {/* Actions */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.editBtn}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('EditProfile' as any)}>
              <Ionicons name="pencil-outline" size={15} color={Colors.primary} />
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareBtn} activeOpacity={0.85}>
              <Ionicons name="share-social-outline" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgesRow}>
            {BADGES.map(b => (
              <View key={b.label} style={styles.badge}>
                <View style={[styles.badgeIcon, {backgroundColor: b.color + '18'}]}>
                  <Ionicons name={b.icon} size={32} color={b.color} />
                </View>
                <Text style={styles.badgeLabel}>{b.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.menuCard}>
            {MENU.map((item, index) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.menuItem, index < MENU.length - 1 && styles.menuItemBorder]}
                activeOpacity={0.7}
                onPress={() => item.route && navigation.navigate(item.route as any)}>
                <View style={[styles.menuIcon, {backgroundColor: item.bg}]}>
                  <Ionicons name={item.icon} size={18} color={item.color} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{height: Spacing['4xl']}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  coverPhoto: {
    height: 160,
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  title: {fontSize: FontSize['2xl'], fontWeight: FontWeight.bold as any, color: Colors.white},
  settingsBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroCard: {
    marginTop: -50,
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius['2xl'],
    borderTopRightRadius: BorderRadius['2xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: 55,
    alignItems: 'center',
  },
  avatarWrap: {
    position: 'absolute',
    top: -50,
    alignItems: 'center',
    zIndex: 10,
  },
  avatar: {
    width: 100, height: 100, borderRadius: 36,
    backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: Colors.background,
    shadowColor: Colors.primary, shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.2, shadowRadius: 15, elevation: 10,
  },
  avatarLetter: {fontSize: FontSize['4xl'], fontWeight: FontWeight.bold as any, color: Colors.primary},
  editAvatarBtn: {
    position: 'absolute',
    bottom: -4, right: -4,
    width: 28, height: 28, borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.white,
  },
  name: {fontSize: FontSize.xl, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: 3},
  email: {fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.sm},
  rolePill: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md, paddingVertical: 4,
    borderRadius: BorderRadius.full, marginBottom: Spacing.sm,
  },
  rolePillText: {fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold as any},
  bio: {fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.md, lineHeight: FontSize.sm * 1.5},
  skillsRow: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, justifyContent: 'center', marginBottom: Spacing.md},
  skillChip: {
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm, paddingVertical: 3,
  },
  skillText: {fontSize: 11, color: Colors.textSecondary},
  linksRow: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md, justifyContent: 'center'},
  linkChip: {flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.sm, paddingVertical: 4, borderWidth: 1, borderColor: Colors.surfaceBorder, maxWidth: 160},
  linkText: {fontSize: 11, color: Colors.textSecondary, flex: 1},
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingTop: Spacing.base,
    marginBottom: Spacing.base,
  },
  statItem: {flex: 1, alignItems: 'center'},
  statVal: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  statLabel: {fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2},
  actionRow: {flexDirection: 'row', width: '100%', gap: Spacing.sm},
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 2,
    backgroundColor: Colors.primaryLight,
  },
  editBtnText: {color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any},
  shareBtn: {
    width: 42, height: 42,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  section: {marginTop: Spacing.base, paddingHorizontal: Spacing.xl},
  sectionTitle: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: Spacing.md},
  badgesRow: {gap: Spacing.md, paddingBottom: Spacing.xs},
  badge: {alignItems: 'center', gap: Spacing.sm, minWidth: 80},
  badgeIcon: {width: 68, height: 68, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
  badgeLabel: {fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium as any, textAlign: 'center'},
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  menuItemBorder: {borderBottomWidth: 1, borderBottomColor: Colors.divider},
  menuIcon: {width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center'},
  menuLabel: {flex: 1, color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.medium as any},
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
    paddingVertical: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.error + '30',
    backgroundColor: Colors.errorLight,
    gap: Spacing.sm,
  },
  logoutText: {color: Colors.error, fontSize: FontSize.base, fontWeight: FontWeight.semibold as any},
});

export default ProfileScreen;
