import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../store';
import {registerUser, clearError} from '../store/slices/authSlice';
import {AppInput} from '../components/common/AppInput';
import {AppButton} from '../components/common/AppButton';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';
import {UserRole} from '../navigation/types';

const {width} = Dimensions.get('window');

const ROLES: UserRole[] = [
  'Developer',
  'Founder',
  'Designer',
  'Product Manager',
  'Engineer',
  'Investor',
  'Marketer',
];

const SignUpScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {isLoading, error} = useAppSelector(state => state.auth);
  
  const [step, setStep] = useState(1);
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [bio, setBio] = useState('');
  const [goals, setGoals] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  const handleNext = () => {
    dispatch(clearError());
    if (step < 3) {
      Animated.timing(slideAnim, {
        toValue: -width * step,
        duration: 300,
        useNativeDriver: true,
      }).start();
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    dispatch(clearError());
    if (step > 1) {
      Animated.timing(slideAnim, {
        toValue: -width * (step - 2),
        duration: 300,
        useNativeDriver: true,
      }).start();
      setStep(prev => prev - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleFinish = () => {
    dispatch(clearError());
    dispatch(registerUser({
      email,
      password,
      name,
      role,
      bio,
      goals,
      githubUrl,
      linkedinUrl
    }));
  };

  const isStep1Valid = name.trim() && email.trim() && password.trim();
  const isStep2Valid = role && bio.trim();

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, step >= 1 && styles.progressActive]} />
            <View style={[styles.progressBar, step >= 2 && styles.progressActive]} />
            <View style={[styles.progressBar, step >= 3 && styles.progressActive]} />
          </View>
          <View style={{width: 40}} />
        </View>

        {!!error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        <Animated.View style={[styles.slider, {transform: [{translateX: slideAnim}]}]}>
          
          {/* STEP 1: Basic Info */}
          <ScrollView style={styles.stepContainer} contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>Let's start with the basics.</Text>
            
            <View style={styles.formGroup}>
              <AppInput
                label="Full Name"
                placeholder="John Doe"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                leftIcon="person-outline"
              />
              <AppInput
                label="Email"
                placeholder="john@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="mail-outline"
              />
              <AppInput
                label="Password"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                leftIcon="lock-closed-outline"
              />
            </View>
            <View style={styles.footer}>
              <AppButton title="Next" onPress={handleNext} disabled={!isStep1Valid} rightIcon="arrow-forward" />
            </View>
          </ScrollView>

          {/* STEP 2: Role & Bio */}
          <ScrollView style={styles.stepContainer} contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Professional details</Text>
            <Text style={styles.subtitle}>What describes you best?</Text>
            
            <View style={styles.rolesWrap}>
              {ROLES.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleChip, role === r && styles.roleChipActive]}
                  onPress={() => setRole(r)}>
                  <Text style={[styles.roleText, role === r && styles.roleTextActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <AppInput
              label="Bio"
              placeholder="I am a full-stack developer passionate about building..."
              value={bio}
              onChangeText={setBio}
              multiline
              leftIcon="information-circle-outline"
            />
            
            <View style={styles.footer}>
              <AppButton title="Next" onPress={handleNext} disabled={!isStep2Valid} rightIcon="arrow-forward" />
            </View>
          </ScrollView>

          {/* STEP 3: Goals & Links */}
          <ScrollView style={styles.stepContainer} contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Goals & Links</Text>
            <Text style={styles.subtitle}>Help others discover you.</Text>
            
            <AppInput
              label="What are your goals?"
              placeholder="Looking for a co-founder, job opportunities..."
              value={goals}
              onChangeText={setGoals}
              multiline
              leftIcon="flag-outline"
            />
            
            <AppInput
              label="GitHub URL"
              placeholder="github.com/username"
              value={githubUrl}
              onChangeText={setGithubUrl}
              autoCapitalize="none"
              leftIcon="logo-github"
            />
            
            <AppInput
              label="LinkedIn URL"
              placeholder="linkedin.com/in/username"
              value={linkedinUrl}
              onChangeText={setLinkedinUrl}
              autoCapitalize="none"
              leftIcon="logo-linkedin"
            />
            
            <View style={styles.footer}>
              <AppButton title="Complete Profile" onPress={handleFinish} loading={isLoading} rightIcon="checkmark" />
            </View>
          </ScrollView>
          
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  flex: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  backBtn: {
    width: 40, height: 40,
    alignItems: 'center', justifyContent: 'center',
  },
  progressContainer: {flexDirection: 'row', gap: 6},
  progressBar: {
    height: 4, width: 30, borderRadius: 2,
    backgroundColor: Colors.surfaceBorder,
  },
  progressActive: {backgroundColor: Colors.primary},
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  errorBannerText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium as any,
    flex: 1,
  },
  slider: {flexDirection: 'row', width: width * 3, flex: 1},
  stepContainer: {width, flex: 1},
  stepContent: {paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'], paddingTop: Spacing.lg},
  title: {fontSize: FontSize['3xl'], fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: 8},
  subtitle: {fontSize: FontSize.base, color: Colors.textSecondary, marginBottom: Spacing.xl},
  formGroup: {gap: Spacing.lg},
  rolesWrap: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl},
  roleChip: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.backgroundCard,
  },
  roleChipActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  roleText: {color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium as any},
  roleTextActive: {color: Colors.white},
  footer: {marginTop: Spacing.xl},
});

export default SignUpScreen;
