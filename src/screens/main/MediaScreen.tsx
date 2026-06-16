import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {Colors} from '../../theme/colors';
import {FontSize, FontWeight} from '../../theme/typography';
import {BorderRadius, Spacing} from '../../theme/spacing';

const {width} = Dimensions.get('window');
const CARD_W = (width - Spacing.xl * 2 - Spacing.md) / 2;

const CATEGORIES = [
  {id: 'All', icon: 'apps-outline'},
  {id: 'Videos', icon: 'play-outline'},
  {id: 'Photos', icon: 'image-outline'},
  {id: 'Stories', icon: 'radio-button-on-outline'},
  {id: 'Reels', icon: 'film-outline'},
];

const MEDIA_ITEMS = [
  {id: '1', icon: 'color-palette-outline', title: 'Design Trends 2026', author: 'DesignHub', type: 'Video', duration: '5:32', likes: '2.4K', color: Colors.primary, bg: Colors.primaryLight},
  {id: '2', icon: 'water-outline', title: 'Ocean Sunrise', author: 'NatureScope', type: 'Photo', duration: '', likes: '8.1K', color: Colors.info, bg: Colors.infoLight},
  {id: '3', icon: 'musical-notes-outline', title: 'Lo-fi Beats Mix', author: 'SoundWave', type: 'Reel', duration: '0:45', likes: '12K', color: Colors.accent, bg: Colors.accentLight},
  {id: '4', icon: 'triangle-outline', title: 'Mountain Trek', author: 'AdventureX', type: 'Video', duration: '12:18', likes: '4.7K', color: Colors.success, bg: Colors.successLight},
  {id: '5', icon: 'restaurant-outline', title: 'Ramen Recipe', author: 'FoodieLife', type: 'Story', duration: '0:15', likes: '3.2K', color: Colors.warning, bg: Colors.warningLight},
  {id: '6', icon: 'hardware-chip-outline', title: 'AI Future Talk', author: 'TechMinds', type: 'Video', duration: '28:04', likes: '9.8K', color: Colors.primary, bg: Colors.primaryLight},
];

const MediaScreen: React.FC = () => {
  const [activeCat, setActiveCat] = useState('All');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Media</Text>
        <TouchableOpacity style={styles.uploadBtn}>
          <Ionicons name="cloud-upload-outline" size={16} color={Colors.primary} />
          <Text style={styles.uploadText}>Upload</Text>
        </TouchableOpacity>
      </View>

      {/* Featured banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>
          <Ionicons name="flame" size={32} color={Colors.primary} />
        </View>
        <View style={styles.bannerText}>
          <Text style={styles.bannerBadge}>TRENDING NOW</Text>
          <Text style={styles.bannerTitle}>This Week's Top Picks</Text>
          <Text style={styles.bannerSub}>Curated just for you</Text>
        </View>
        <TouchableOpacity style={styles.bannerCta}>
          <Text style={styles.bannerCtaText}>Explore</Text>
          <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cats}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catPill, activeCat === cat.id && styles.catPillActive]}
            onPress={() => setActiveCat(cat.id)}>
            <Ionicons
              name={cat.icon}
              size={14}
              color={activeCat === cat.id ? Colors.white : Colors.textSecondary}
            />
            <Text style={[styles.catText, activeCat === cat.id && styles.catTextActive]}>
              {cat.id}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {MEDIA_ITEMS.map(item => (
            <TouchableOpacity key={item.id} style={styles.mediaCard} activeOpacity={0.85}>
              {/* Thumbnail */}
              <View style={[styles.thumb, {backgroundColor: item.bg}]}>
                <Ionicons name={item.icon} size={42} color={item.color} />
                {item.duration ? (
                  <View style={styles.durationTag}>
                    <Ionicons name="time-outline" size={10} color={Colors.white} />
                    <Text style={styles.durationText}>{item.duration}</Text>
                  </View>
                ) : null}
                <View style={[styles.typeTag, {backgroundColor: item.color}]}>
                  <Text style={styles.typeText}>{item.type}</Text>
                </View>
              </View>
              {/* Info */}
              <View style={styles.mediaInfo}>
                <Text style={styles.mediaTitle} numberOfLines={2}>{item.title}</Text>
                <View style={styles.mediaFooter}>
                  <Text style={styles.mediaAuthor}>{item.author}</Text>
                  <View style={styles.likeRow}>
                    <Ionicons name="heart" size={11} color={Colors.error} />
                    <Text style={styles.likeText}>{item.likes}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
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
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  uploadText: {color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any},
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    marginHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: Spacing.md,
  },
  bannerIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerText: {flex: 1},
  bannerBadge: {fontSize: 9, fontWeight: FontWeight.bold as any, color: Colors.primary, letterSpacing: 1, marginBottom: 2},
  bannerTitle: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  bannerSub: {fontSize: FontSize.xs, color: Colors.textMuted},
  bannerCta: {flexDirection: 'row', alignItems: 'center', gap: 3},
  bannerCtaText: {color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any},
  cats: {paddingHorizontal: Spacing.xl, paddingBottom: Spacing.base, gap: Spacing.sm},
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  catPillActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  catText: {color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium as any},
  catTextActive: {color: Colors.white},
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  mediaCard: {
    width: CARD_W,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    shadowColor: Colors.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  thumb: {
    height: CARD_W * 0.72,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  durationTag: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  durationText: {color: Colors.white, fontSize: 10},
  typeTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeText: {color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold as any, letterSpacing: 0.3},
  mediaInfo: {padding: Spacing.sm},
  mediaTitle: {color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any, lineHeight: FontSize.sm * 1.4, marginBottom: 5},
  mediaFooter: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  mediaAuthor: {color: Colors.textMuted, fontSize: 11},
  likeRow: {flexDirection: 'row', alignItems: 'center', gap: 3},
  likeText: {color: Colors.textMuted, fontSize: 11},
});

export default MediaScreen;
