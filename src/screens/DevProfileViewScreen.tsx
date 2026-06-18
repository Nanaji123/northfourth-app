import React, { useState, useEffect } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAppDispatch, useAppSelector } from '../store';
import { sendConnectRequest } from '../store/slices/nearbySlice';
import { initiateConversation } from '../store/slices/chatSlice';
import { MainStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { FontSize, FontWeight } from '../theme/typography';
import { BorderRadius, Spacing } from '../theme/spacing';
import { backendApi } from '../api/backend';

type NavProp = NativeStackNavigationProp<MainStackParamList>;
type RouteType = RouteProp<MainStackParamList, 'DevProfileView'>;

const DevProfileViewScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const dispatch = useAppDispatch();
  const { user } = route.params;

  const nearbyUsers = useAppSelector(s => s.nearby.users);
  const liveUser = nearbyUsers.find(u => u.id === user.id) ?? user;

  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  useEffect(() => {
    const loadPosts = async () => {
      setLoadingPosts(true);
      try {
        const data = await backendApi.getUserPosts(liveUser.id);
        setUserPosts(data);
      } catch (_) {
        setUserPosts([]);
      }
      setLoadingPosts(false);
    };
    loadPosts();
  }, [liveUser.id]);

  const handleConnect = () => {
    dispatch(sendConnectRequest(liveUser.id));
    Alert.alert('Request Sent!', `A connection request was sent to ${liveUser.name}.`);
  };

  const handleMessage = async () => {
    try {
      const result = await dispatch(initiateConversation(liveUser.id)).unwrap();
      navigation.navigate('ChatDetail', {
        chatId: result.id,
        userName: liveUser.name,
        userRole: liveUser.role,
        initials: liveUser.initials,
        color: liveUser.color,
      });
    } catch (e) {
      Alert.alert('Error', 'Could not start conversation');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Nav header */}
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.moreBtn}>
          <Ionicons name="ellipsis-horizontal" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing['3xl'] }}>
        {/* Cover Photo Area */}
        <View style={[styles.coverPhoto, { backgroundColor: liveUser.color + '20' }]}>
          <View style={[styles.coverPattern, { backgroundColor: liveUser.color }]} />
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={[styles.avatarWrap, { borderColor: Colors.background }]}>
            <View style={[styles.avatar, { backgroundColor: liveUser.color + '18' }]}>
              <Text style={[styles.avatarText, { color: liveUser.color }]}>{liveUser.initials}</Text>
            </View>
          </View>
          <Text style={styles.name}>{liveUser.name}</Text>
          <View style={[styles.roleBadge, { backgroundColor: liveUser.color + '18' }]}>
            <Text style={[styles.roleText, { color: liveUser.color }]}>{liveUser.role}</Text>
          </View>
          <View style={styles.distanceRow}>
            <Ionicons name="location-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.distanceText}>{liveUser.distance} away</Text>
          </View>
          <Text style={styles.bio}>{liveUser.bio}</Text>

          {/* Action buttons */}
          <View style={styles.actionRow}>
            {liveUser.connected ? (
              <TouchableOpacity style={styles.messageBtn} onPress={handleMessage} activeOpacity={0.85}>
                <Ionicons name="chatbubble-outline" size={18} color={Colors.white} />
                <Text style={styles.messageBtnText}>Message</Text>
              </TouchableOpacity>
            ) : liveUser.requestSent ? (
              <View style={styles.pendingBtn}>
                <Ionicons name="time-outline" size={18} color={Colors.textMuted} />
                <Text style={styles.pendingBtnText}>Request Sent</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.connectBtn} onPress={handleConnect} activeOpacity={0.85}>
                <Ionicons name="person-add-outline" size={18} color={Colors.white} />
                <Text style={styles.connectBtnText}>Connect</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.shareBtn}>
              <Ionicons name="share-social-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[{ val: String(liveUser.connections), label: 'Connections' }, { val: String(liveUser.posts), label: 'Posts' }, { val: liveUser.distance, label: 'Distance' }].map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statVal}>{s.val}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.skillsWrap}>
            {liveUser.skills.map(s => (
              <View key={s} style={[styles.skillChip, { backgroundColor: liveUser.color + '12', borderColor: liveUser.color + '30' }]}>
                <Text style={[styles.skillText, { color: liveUser.color }]}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Links */}
        {(liveUser.githubUrl || liveUser.linkedinUrl) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Links</Text>
            {liveUser.githubUrl && (
              <TouchableOpacity style={styles.linkRow}>
                <Ionicons name="logo-github" size={20} color={Colors.textPrimary} />
                <Text style={styles.linkText}>{liveUser.githubUrl}</Text>
                <Ionicons name="open-outline" size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
            {liveUser.linkedinUrl && (
              <TouchableOpacity style={styles.linkRow}>
                <Ionicons name="logo-linkedin" size={20} color={Colors.info} />
                <Text style={styles.linkText}>{liveUser.linkedinUrl}</Text>
                <Ionicons name="open-outline" size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Recent posts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Posts</Text>
          {loadingPosts ? (
            <View style={styles.postsLoading}>
              <ActivityIndicator size="small" color={Colors.primary} />
            </View>
          ) : userPosts.length === 0 ? (
            <View style={styles.postsEmpty}>
              <Text style={styles.postsEmptyText}>No posts yet</Text>
            </View>
          ) : (
            userPosts.map(p => (
              <View key={p.id} style={styles.postCard}>
                <Text style={styles.postContent}>{p.content}</Text>
                <View style={styles.postFooter}>
                  <View style={styles.postStat}>
                    <Ionicons name="heart-outline" size={13} color={Colors.textMuted} />
                    <Text style={styles.postStatText}>{p.likes}</Text>
                  </View>
                  <View style={styles.postStat}>
                    <Ionicons name="chatbubble-outline" size={13} color={Colors.textMuted} />
                    <Text style={styles.postStatText}>{p.comments}</Text>
                  </View>
                  <Text style={styles.postTime}>{p.timestamp}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  navHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  moreBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    marginTop: -50,
  },
  coverPhoto: {
    height: 140,
    width: '100%',
    overflow: 'hidden',
  },
  coverPattern: {
    opacity: 0.1,
    height: '100%', width: '100%',
  },
  avatarWrap: {
    width: 104, height: 104, borderRadius: 32,
    backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.base,
    borderWidth: 4,
  },
  avatar: {
    width: 96, height: 96, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FontSize['3xl'], fontWeight: FontWeight.bold as any },
  name: { fontSize: FontSize.xl, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: Spacing.sm },
  roleBadge: { paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: BorderRadius.full, marginBottom: Spacing.sm },
  roleText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any },
  distanceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.md },
  distanceText: { fontSize: FontSize.sm, color: Colors.textMuted },
  bio: { fontSize: FontSize.base, color: Colors.textSecondary, textAlign: 'center', lineHeight: FontSize.base * 1.6, marginBottom: Spacing.xl },
  actionRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  connectBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.primary, borderRadius: BorderRadius.lg,
    paddingVertical: 12, paddingHorizontal: Spacing.xl,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 6,
  },
  connectBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.semibold as any },
  messageBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.primary, borderRadius: BorderRadius.lg,
    paddingVertical: 12, paddingHorizontal: Spacing.xl,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 6,
  },
  messageBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.semibold as any },
  pendingBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg,
    paddingVertical: 12, paddingHorizontal: Spacing.xl,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  pendingBtnText: { color: Colors.textMuted, fontSize: FontSize.base },
  shareBtn: {
    width: 46, height: 46, borderRadius: 15,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
    marginBottom: Spacing.base,
    overflow: 'hidden',
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: Spacing.base },
  statVal: { fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: Spacing.md },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  skillChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm - 1,
    borderRadius: BorderRadius.full, borderWidth: 1,
  },
  skillText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium as any },
  linkRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.md,
    padding: Spacing.base, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  linkText: { flex: 1, fontSize: FontSize.sm, color: Colors.primary },
  postCard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  postContent: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: FontSize.sm * 1.6, marginBottom: Spacing.sm },
  postFooter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.base },
  postStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  postStatText: { fontSize: FontSize.xs, color: Colors.textMuted },
  postTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginLeft: 'auto' },
  postsLoading: { alignItems: 'center', paddingVertical: Spacing.xl },
  postsEmpty: { alignItems: 'center', paddingVertical: Spacing.xl },
  postsEmptyText: { fontSize: FontSize.sm, color: Colors.textMuted },
});

export default DevProfileViewScreen;
