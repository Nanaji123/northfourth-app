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
  Image,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {launchImageLibrary} from 'react-native-image-picker';
import {useAppDispatch, useAppSelector} from '../store';
import {registerUser, clearError} from '../store/slices/authSlice';
import {AppInput} from '../components/common/AppInput';
import {AppButton} from '../components/common/AppButton';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';
import {UserRole} from '../navigation/types';
import {uploadImageToCloudinary} from '../utils/cloudinary';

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

const SKILLS_LIST = [
  'React', 'React Native', 'Node.js', 'Python', 'TypeScript', 'AWS', 'Firebase', 'Supabase', 'UI/UX', 'Marketing', 'Sales'
];

const AVAILABILITY = [
  {label: 'Open to Work', value: 'open_to_work'},
  {label: 'Open to Collaborate', value: 'open_to_collaborate'},
  {label: 'Hiring', value: 'hiring'},
  {label: 'Not Looking', value: 'not_looking'},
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
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [role, setRole] = useState<UserRole | ''>('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  
  const [companyName, setCompanyName] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('');
  const [timezone, setTimezone] = useState('');
  
  const [goals, setGoals] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const pickImage = async () => {
    const result = await launchImageLibrary({mediaType: 'photo', quality: 0.8});
    if (result.assets && result.assets[0].uri) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const toggleSkill = (skill: string) => {
    setSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);
  };

  const handleNext = () => {
    dispatch(clearError());
    if (step < 4) {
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

  const handleFinish = async () => {
    dispatch(clearError());
    let avatarUrl = '';
    
    if (avatarUri) {
      setIsUploading(true);
      try {
        avatarUrl = await uploadImageToCloudinary(avatarUri);
      } catch (e) {
        console.error(e);
      }
      setIsUploading(false);
    }

    dispatch(registerUser({
      email,
      password,
      name,
      role,
      bio,
      goals,
      githubUrl,
      linkedinUrl,
      avatarUrl,
      skills,
      companyName,
      yearsOfExperience,
      availabilityStatus,
      timezone,
      portfolioUrl,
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
            <View style={[styles.progressBar, step >= 4 && styles.progressActive]} />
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
            
            <View style={styles.avatarContainer}>
              <TouchableOpacity style={styles.avatarPicker} onPress={pickImage}>
                {avatarUri ? (
                  <Image source={{uri: avatarUri}} style={styles.avatarImage} />
                ) : (
                  <Ionicons name="camera-outline" size={32} color={Colors.textSecondary} />
                )}
                <View style={styles.avatarBadge}>
                  <Ionicons name="add" size={16} color={Colors.white} />
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarText}>Upload Photo</Text>
            </View>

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
            
            <Text style={styles.sectionTitle}>Your Role</Text>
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

            <Text style={[styles.sectionTitle, {marginTop: 10}]}>Skills / Tags</Text>
            <View style={styles.rolesWrap}>
              {SKILLS_LIST.map(skill => {
                const isActive = skills.includes(skill);
                return (
                  <TouchableOpacity
                    key={skill}
                    style={[styles.roleChip, isActive && styles.roleChipActive]}
                    onPress={() => toggleSkill(skill)}>
                    <Text style={[styles.roleText, isActive && styles.roleTextActive]}>{skill}</Text>
                  </TouchableOpacity>
                );
              })}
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

          {/* STEP 3: Experience */}
          <ScrollView style={styles.stepContainer} contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Experience & Availability</Text>
            <Text style={styles.subtitle}>Tell us more about your current status.</Text>
            
            <View style={styles.formGroup}>
              <AppInput
                label="Company Name (Optional)"
                placeholder="Current Company"
                value={companyName}
                onChangeText={setCompanyName}
                leftIcon="business-outline"
              />
              <AppInput
                label="Years of Experience (Optional)"
                placeholder="e.g. 5"
                value={yearsOfExperience}
                onChangeText={setYearsOfExperience}
                keyboardType="number-pad"
                leftIcon="time-outline"
              />
              <AppInput
                label="Timezone (Optional)"
                placeholder="e.g. EST, IST, GMT"
                value={timezone}
                onChangeText={setTimezone}
                leftIcon="globe-outline"
              />
            </View>

            <Text style={[styles.sectionTitle, {marginTop: 20}]}>Availability Status</Text>
            <View style={styles.rolesWrap}>
              {AVAILABILITY.map(av => (
                <TouchableOpacity
                  key={av.value}
                  style={[styles.roleChip, availabilityStatus === av.value && styles.roleChipActive]}
                  onPress={() => setAvailabilityStatus(av.value)}>
                  <Text style={[styles.roleText, availabilityStatus === av.value && styles.roleTextActive]}>{av.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.footer}>
              <AppButton title="Next" onPress={handleNext} rightIcon="arrow-forward" />
            </View>
          </ScrollView>

          {/* STEP 4: Goals & Links */}
          <ScrollView style={styles.stepContainer} contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Goals & Links</Text>
            <Text style={styles.subtitle}>Help others discover you.</Text>
            
            <View style={styles.formGroup}>
              <AppInput
                label="What are your goals?"
                placeholder="Looking for a co-founder, job opportunities..."
                value={goals}
                onChangeText={setGoals}
                multiline
                leftIcon="flag-outline"
              />
              
              <AppInput
                label="Portfolio URL (Optional)"
                placeholder="yourwebsite.com"
                value={portfolioUrl}
                onChangeText={setPortfolioUrl}
                autoCapitalize="none"
                leftIcon="link-outline"
              />

              <AppInput
                label="GitHub URL (Optional)"
                placeholder="github.com/username"
                value={githubUrl}
                onChangeText={setGithubUrl}
                autoCapitalize="none"
                leftIcon="logo-github"
              />
              
              <AppInput
                label="LinkedIn URL (Optional)"
                placeholder="linkedin.com/in/username"
                value={linkedinUrl}
                onChangeText={setLinkedinUrl}
                autoCapitalize="none"
                leftIcon="logo-linkedin"
              />
            </View>
            
            <View style={styles.footer}>
              <AppButton 
                title={isUploading ? "Uploading Photo..." : "Complete Profile"} 
                onPress={handleFinish} 
                loading={isLoading || isUploading} 
                disabled={isLoading || isUploading}
                rightIcon="checkmark" 
              />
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
    height: 4, width: 25, borderRadius: 2,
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
  slider: {flexDirection: 'row', width: width * 4, flex: 1},
  stepContainer: {width, flex: 1},
  stepContent: {paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'], paddingTop: Spacing.lg},
  title: {fontSize: FontSize['3xl'], fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: 8},
  subtitle: {fontSize: FontSize.base, color: Colors.textSecondary, marginBottom: Spacing.xl},
  
  avatarContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatarPicker: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  avatarText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium as any,
  },

  formGroup: {gap: Spacing.lg},
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold as any,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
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
