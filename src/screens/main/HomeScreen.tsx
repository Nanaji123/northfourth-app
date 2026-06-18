import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Alert} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../../store';
import {toggleLikePost, fetchFeed} from '../../store/slices/feedSlice';
import {MainStackParamList} from '../../navigation/types';
import {Colors} from '../../theme/colors';
import {FontSize, FontWeight} from '../../theme/typography';
import {BorderRadius, Spacing} from '../../theme/spacing';

type NavProp = NativeStackNavigationProp<MainStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const posts = useAppSelector(s => s.feed.posts);
  const isLoading = useAppSelector(s => s.feed.isLoading);
  const feedError = useAppSelector(s => s.feed.error);
  const nearbyCount = useAppSelector(s => s.nearby.users.length);

  useEffect(() => {
    dispatch(fetchFeed());
  }, [dispatch]);

  // Re-fetch whenever this screen comes into focus (e.g. after adding a comment)
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchFeed());
    }, [dispatch])
  );

  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning 👋</Text>
            <Text style={styles.name}>{firstName}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications' as any)}>
              <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile' as any)}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0) ?? 'U'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Nearby radar teaser ── */}
        <TouchableOpacity
          style={styles.radarTeaser}
          onPress={() => navigation.navigate('Nearby' as any)}
          activeOpacity={0.85}>
          <View style={styles.radarLeft}>
            <View style={styles.radarIconWrap}>
              <Ionicons name="radio-outline" size={28} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.radarTitle}>{nearbyCount} builders nearby</Text>
              <Text style={styles.radarSub}>Tap to scan your area</Text>
            </View>
          </View>
          <View style={styles.radarRight}>
            {/* mini pulse */}
            <View style={styles.miniPulse3} />
            <View style={styles.miniPulse2} />
            <View style={styles.miniPulse1} />
            <Ionicons name="locate-outline" size={22} color={Colors.primary} />
          </View>
        </TouchableOpacity>

        {/* ── Compose shortcut ── */}
        <TouchableOpacity
          style={styles.composeBar}
          onPress={() => navigation.navigate('CreatePost')}
          activeOpacity={0.8}>
          <View style={styles.composeAvatar}>
            <Text style={styles.composeAvatarText}>{user?.name?.charAt(0) ?? 'U'}</Text>
          </View>
          <Text style={styles.composePlaceholder}>
            Share a thought, idea or project...
          </Text>
          <View style={styles.composeActions}>
            <Ionicons name="code-slash-outline" size={18} color={Colors.primary} />
            <Ionicons name="image-outline" size={18} color={Colors.success} />
          </View>
        </TouchableOpacity>

        {/* ── Feed ── */}
        <View style={styles.feedHeader}>
          <Text style={styles.feedTitle}>Feed</Text>
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => Alert.alert('Sort Feed', 'Choose your feed order:', [{text: 'Latest'}, {text: 'Trending'}, {text: 'Cancel', style: 'cancel'}])}>
            <Ionicons name="filter-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.filterText}>Latest</Text>
          </TouchableOpacity>
        </View>

        {isLoading && posts.length === 0 && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading feed...</Text>
          </View>
        )}

        {!isLoading && feedError && (
          <View style={styles.loadingWrap}>
            <Ionicons name="cloud-offline-outline" size={28} color={Colors.textMuted} />
            <Text style={styles.loadingText}>Could not load feed</Text>
            <Text style={[styles.loadingText, {fontSize: FontSize.xs}]}>{feedError}</Text>
            <TouchableOpacity onPress={() => dispatch(fetchFeed())} style={{marginTop: 8}}>
              <Text style={{color: Colors.primary, fontSize: FontSize.sm}}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isLoading && !feedError && posts.length === 0 && (
          <View style={styles.loadingWrap}>
            <Ionicons name="newspaper-outline" size={28} color={Colors.textMuted} />
            <Text style={styles.loadingText}>No posts yet. Be the first!</Text>
          </View>
        )}

        {posts.map(post => (
          <TouchableOpacity key={post.id} style={styles.postCard} onPress={() => navigation.navigate('PostDetail' as any, {postId: post.id})} activeOpacity={0.9}>
            {/* Author */}
            <View style={styles.postAuthor}>
              <View style={[styles.postAvatar, {backgroundColor: post.color + '18'}]}>
                <Text style={[styles.postAvatarText, {color: post.color}]}>{post.initials}</Text>
              </View>
              <View style={styles.postAuthorInfo}>
                <Text style={styles.postAuthorName}>{post.userName}</Text>
                <View style={styles.postMeta}>
                  <View style={[styles.postRoleBadge, {backgroundColor: post.color + '15'}]}>
                    <Text style={[styles.postRoleText, {color: post.color}]}>{post.userRole}</Text>
                  </View>
                  <Text style={styles.postTime}> · {post.timestamp}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.moreBtn}>
                <Ionicons name="ellipsis-horizontal" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <Text style={styles.postContent}>{post.content}</Text>

            {/* Tags */}
            {post.tags.length > 0 && (
              <View style={styles.tagsRow}>
                {post.tags.map(tag => (
                  <TouchableOpacity key={tag} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Actions */}
            <View style={styles.postDivider} />
            <View style={styles.postActions}>
              <TouchableOpacity
                style={styles.action}
                onPress={() => dispatch(toggleLikePost(post.id))}>
                <Ionicons
                  name={post.liked ? 'heart' : 'heart-outline'}
                  size={18}
                  color={post.liked ? Colors.error : Colors.textSecondary}
                />
                <Text style={[styles.actionText, post.liked && {color: Colors.error}]}>
                  {post.likes}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.action} onPress={() => navigation.navigate('PostDetail' as any, {postId: post.id})}>
                <Ionicons name="chatbubble-outline" size={17} color={Colors.textSecondary} />
                <Text style={styles.actionText}>{post.comments}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.action}>
                <Ionicons name="repeat-outline" size={19} color={Colors.textSecondary} />
                <Text style={styles.actionText}>Repost</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.action}>
                <Ionicons name="share-social-outline" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{height: Spacing['3xl']}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.backgroundCard},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.base,
    backgroundColor: Colors.background,
  },
  greeting: {fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.medium as any},
  name: {fontSize: FontSize.xl, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  headerRight: {flexDirection: 'row', alignItems: 'center', gap: Spacing.sm},
  iconBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
    position: 'relative',
  },
  notifDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.error,
    borderWidth: 1.5, borderColor: Colors.background,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: {color: Colors.white, fontWeight: FontWeight.bold as any, fontSize: FontSize.base},
  // Radar teaser
  radarTeaser: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primaryLight,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.base,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.primary + '25',
  },
  radarLeft: {flexDirection: 'row', alignItems: 'center', gap: Spacing.md},
  radarIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15, shadowRadius: 6, elevation: 3,
  },
  radarTitle: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.primary},
  radarSub: {fontSize: FontSize.xs, color: Colors.primaryMid, marginTop: 2},
  radarRight: {alignItems: 'center', justifyContent: 'center', position: 'relative'},
  miniPulse1: {position: 'absolute', width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: Colors.primary, opacity: 0.5},
  miniPulse2: {position: 'absolute', width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: Colors.primary, opacity: 0.35},
  miniPulse3: {position: 'absolute', width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: Colors.primary, opacity: 0.2},
  // Compose
  composeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.md,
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
  composeAvatar: {
    width: 38, height: 38, borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  composeAvatarText: {color: Colors.white, fontWeight: FontWeight.bold as any, fontSize: FontSize.sm},
  composePlaceholder: {flex: 1, color: Colors.textMuted, fontSize: FontSize.sm},
  composeActions: {flexDirection: 'row', gap: Spacing.sm},
  // Feed
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  feedTitle: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  filterBtn: {flexDirection: 'row', alignItems: 'center', gap: 4},
  filterText: {fontSize: FontSize.sm, color: Colors.textSecondary},
  loadingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['3xl'],
    gap: Spacing.sm,
  },
  loadingText: {fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center'},
  // Post card
  postCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    shadowColor: Colors.shadow,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  postAuthor: {flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, gap: Spacing.sm},
  postAvatar: {width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center'},
  postAvatarText: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any},
  postAuthorInfo: {flex: 1},
  postAuthorName: {fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any, color: Colors.textPrimary},
  postMeta: {flexDirection: 'row', alignItems: 'center', marginTop: 3},
  postRoleBadge: {paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4},
  postRoleText: {fontSize: 10, fontWeight: FontWeight.semibold as any},
  postTime: {fontSize: FontSize.xs, color: Colors.textMuted},
  moreBtn: {padding: Spacing.xs},
  postContent: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: FontSize.base * 1.65,
    marginBottom: Spacing.md,
  },
  tagsRow: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md},
  tagChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  tagText: {fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.medium as any},
  postDivider: {height: 1, backgroundColor: Colors.divider, marginBottom: Spacing.md},
  postActions: {flexDirection: 'row', alignItems: 'center', gap: Spacing.xl},
  action: {flexDirection: 'row', alignItems: 'center', gap: 5},
  actionText: {fontSize: FontSize.sm, color: Colors.textMuted},
});

export default HomeScreen;
