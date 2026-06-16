import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Animated,
  ListRenderItem,
  useWindowDimensions,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch} from '../store';
import {setHasSeenIntro} from '../store/slices/authSlice';
import {AuthStackParamList} from '../navigation/AuthNavigator';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';

const {width} = Dimensions.get('window');
type IntroNavProp = NativeStackNavigationProp<AuthStackParamList, 'Intro'>;

interface Slide {
  id: string;
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
}

const slides: Slide[] = [
  {
    id: '1',
    icon: 'globe-outline',
    iconColor: Colors.primary,
    iconBg: Colors.primaryLight,
    title: 'Connect With\nThe World',
    subtitle: 'Build meaningful connections with people who share your passions and goals.',
  },
  {
    id: '2',
    icon: 'film-outline',
    iconColor: Colors.accent,
    iconBg: Colors.accentLight,
    title: 'Discover Rich\nMedia',
    subtitle: 'Explore videos, photos, and stories that inspire and entertain you every day.',
  },
  {
    id: '3',
    icon: 'rocket-outline',
    iconColor: Colors.success,
    iconBg: Colors.successLight,
    title: 'Grow Every\nSingle Day',
    subtitle: 'Track your progress, celebrate milestones, and become your best self.',
  },
];

const IntroScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<IntroNavProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({index: currentIndex + 1});
    } else {
      handleGetStarted();
    }
  };

  const handleGetStarted = () => {
    dispatch(setHasSeenIntro());
    navigation.navigate('Login');
  };

  const renderSlide: ListRenderItem<Slide> = ({item}) => (
    <View style={styles.slide}>
      <View style={[styles.iconContainer, {backgroundColor: item.iconBg}]}>
        <Ionicons name={item.icon} size={72} color={item.iconColor} />
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  );

  const isLast = currentIndex === slides.length - 1;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header row */}
      <View style={styles.logoRow}>
        <Image 
          source={require('../assests/logon4.png')} 
          style={styles.logoImage} 
          resizeMode="contain"
        />
      </View>
      <View style={styles.topRow}>
        <View />
        {!isLast && (
          <TouchableOpacity onPress={handleGetStarted} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={item => item.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {x: scrollX}}}],
          {useNativeDriver: false},
        )}
        onMomentumScrollEnd={e => {
          setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
        style={styles.flatList}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {/* Pagination dots */}
        <View style={styles.dotsRow}>
          {slides.map((_, i) => {
            const dotWidth = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [8, 28, 8],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [0.25, 1, 0.25],
              extrapolate: 'clamp',
            });
            return <Animated.View key={i} style={[styles.dot, {width: dotWidth, opacity}]} />;
          })}
        </View>

        {/* CTA */}
        <TouchableOpacity style={styles.ctaButton} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.ctaText}>{isLast ? 'Get Started' : 'Next'}</Text>
          <Ionicons
            name={isLast ? 'arrow-forward-circle' : 'arrow-forward'}
            size={20}
            color={Colors.white}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleGetStarted} style={styles.signInRow}>
          <Text style={styles.signInText}>Already have an account? </Text>
          <Text style={styles.signInLink}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  logoRow: {
    position: 'absolute',
    top: Spacing['2xl'],
    left: Spacing.xl,
    zIndex: 10,
  },
  logoImage: {
    width: 40,
    height: 40,
  },
  skipText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium as any,
  },
  flatList: {flex: 1},
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3xl'],
  },
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold as any,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: FontSize['3xl'] * 1.25,
    marginBottom: Spacing.base,
  },
  subtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: FontSize.base * 1.65,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.base,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  ctaButton: {
    backgroundColor: Colors.primary,
    width: '100%',
    paddingVertical: 16,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold as any,
  },
  signInRow: {flexDirection: 'row', alignItems: 'center'},
  signInText: {color: Colors.textMuted, fontSize: FontSize.sm},
  signInLink: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold as any,
  },
});

export default IntroScreen;
