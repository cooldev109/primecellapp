/**
 * PrimeCell Weekly Check-In Screen
 * 5-step form to collect weekly progress data and adjust plan
 */

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import * as storage from '../../lib/storage/secureStorage';
import { Button, Input, Typography, Card, SuccessModal } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

export default function CheckIn() {
  const router = useRouter();
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form state
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // Subjective signals (sliders 0-10)
  const [energy, setEnergy] = useState(5);
  const [hunger, setHunger] = useState(5);
  const [sleep, setSleep] = useState(5);
  const [stress, setStress] = useState(5);

  const [adherence, setAdherence] = useState('');
  const [perception, setPerception] = useState('');
  const [events, setEvents] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Slider drag state — disables ScrollView while dragging
  const [isSliding, setIsSliding] = useState(false);

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [planData, setPlanData] = useState({
    title: '',
    reasoning: '',
    newCalories: 0,
    adjustment: 0,
  });

  // Photo upload handlers
  const pickImageFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.permissionRequired'), t('checkin.cameraPermission'));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const pickImageFromGallery = async () => {
    const { status} = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.permissionRequired'), t('checkin.galleryPermission'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      t('checkin.photoAlertTitle'),
      t('common.chooseOption'),
      [
        { text: t('common.takePhoto'), onPress: pickImageFromCamera },
        { text: t('common.chooseFromGallery'), onPress: pickImageFromGallery },
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!weight || parseFloat(weight) < 30 || parseFloat(weight) > 300) {
        newErrors.weight = t('checkin.weightError');
      }
      if (waist && (parseFloat(waist) < 40 || parseFloat(waist) > 200)) {
        newErrors.waist = t('checkin.waistError');
      }
    }

    // Step 2 (sliders) - no validation needed, always valid

    if (currentStep === 3) {
      if (!adherence) {
        newErrors.adherence = t('checkin.adherenceError');
      }
    }

    // Step 4 (events) - optional, no validation needed

    if (currentStep === 5) {
      if (!perception) {
        newErrors.perception = t('checkin.perceptionError');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      setShowForm(false);
      setStep(1);
    }
  };

  const toggleEvent = (event: string) => {
    setEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  const handleSubmit = async () => {
    if (!validateStep(step)) return;

    setLoading(true);

    try {
      const token = await storage.getItem('authToken');

      const checkinData = {
        weight: parseFloat(weight),
        waist: waist ? parseFloat(waist) : undefined,
        photoUrl: photoUri || undefined,
        energy: Math.round(energy),
        hunger: Math.round(hunger),
        sleep: Math.round(sleep),
        stress: Math.round(stress),
        adherence,
        perception,
        events,
        notes,
      };

      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';
      const response = await fetch(`${apiUrl}/checkins/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(checkinData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Check-in failed');
      }

      const data = await response.json();
      console.log('✅ Check-in submitted, plan adjusted:', data.data.adjustedPlan);

      // Show premium success modal
      const { adjustment, newCalories, reasoning, title } = data.data.adjustedPlan;

      setPlanData({
        title: title || 'Outstanding Progress!',
        reasoning,
        newCalories,
        adjustment,
      });
      setShowSuccessModal(true);
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('checkin.submitError'));
      console.error('Check-in error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('checkin.step1Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('checkin.step1Subtitle')}
            </Typography>

            <Input
              label={t('checkin.weightLabel')}
              placeholder={t('checkin.weightPlaceholder')}
              value={weight}
              onChangeText={setWeight}
              error={errors.weight}
              keyboardType="numeric"
            />

            <Input
              label={t('checkin.waistLabel')}
              placeholder={t('checkin.waistPlaceholder')}
              value={waist}
              onChangeText={setWaist}
              error={errors.waist}
              keyboardType="numeric"
            />

            <View style={styles.photoSection}>
              <Text style={styles.label}>{t('checkin.progressPhotoLabel')}</Text>
              {photoUri ? (
                <View style={styles.photoContainer}>
                  <Image source={{ uri: photoUri }} style={styles.photoPreview} resizeMode="cover" />
                  <Button variant="secondary" onPress={showImagePickerOptions} style={styles.changePhotoButton}>
                    {t('common.changePhoto')}
                  </Button>
                </View>
              ) : (
                <Button variant="secondary" onPress={showImagePickerOptions} fullWidth>
                  {t('common.uploadPhoto')}
                </Button>
              )}
            </View>
          </View>
        );

      case 2:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('checkin.step2Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('checkin.step2Subtitle')}
            </Typography>

            {/* Energy Slider */}
            <View style={styles.sliderGroup}>
              <Text style={styles.sliderLabel}>{t('checkin.energyLabel')}</Text>
              <View style={styles.sliderValueContainer}>
                <Text style={styles.sliderValue}>{Math.round(energy)}</Text>
                <Text style={styles.sliderScale}>{t('checkin.energyScale')}</Text>
              </View>
              <LinearGradient
                colors={['#EF4444', '#FCD34D', '#22C55E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.sliderGradient}
              >
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={10}
                  step={0.5}
                  value={energy}
                  onValueChange={setEnergy}
                  onSlidingStart={() => setIsSliding(true)}
                  onSlidingComplete={() => setIsSliding(false)}
                  minimumTrackTintColor="transparent"
                  maximumTrackTintColor="transparent"
                  thumbTintColor={colors.white}
                />
              </LinearGradient>
            </View>

            {/* Hunger Slider */}
            <View style={styles.sliderGroup}>
              <Text style={styles.sliderLabel}>{t('checkin.hungerLabel')}</Text>
              <View style={styles.sliderValueContainer}>
                <Text style={styles.sliderValue}>{Math.round(hunger)}</Text>
                <Text style={styles.sliderScale}>{t('checkin.hungerScale')}</Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={10}
                step={0.5}
                value={hunger}
                onValueChange={setHunger}
                onSlidingStart={() => setIsSliding(true)}
                onSlidingComplete={() => setIsSliding(false)}
                minimumTrackTintColor={colors.orange}
                maximumTrackTintColor={colors.gray200}
                thumbTintColor={colors.orange}
              />
            </View>

            {/* Sleep Slider */}
            <View style={styles.sliderGroup}>
              <Text style={styles.sliderLabel}>{t('checkin.sleepLabel')}</Text>
              <View style={styles.sliderValueContainer}>
                <Text style={styles.sliderValue}>{Math.round(sleep)}</Text>
                <Text style={styles.sliderScale}>{t('checkin.sleepScale')}</Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={10}
                step={0.5}
                value={sleep}
                onValueChange={setSleep}
                onSlidingStart={() => setIsSliding(true)}
                onSlidingComplete={() => setIsSliding(false)}
                minimumTrackTintColor={colors.cyan}
                maximumTrackTintColor={colors.gray200}
                thumbTintColor={colors.cyan}
              />
            </View>

            {/* Stress Slider */}
            <View style={styles.sliderGroup}>
              <Text style={styles.sliderLabel}>{t('checkin.stressLabel')}</Text>
              <View style={styles.sliderValueContainer}>
                <Text style={styles.sliderValue}>{Math.round(stress)}</Text>
                <Text style={styles.sliderScale}>{t('checkin.stressScale')}</Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={10}
                step={0.5}
                value={stress}
                onValueChange={setStress}
                onSlidingStart={() => setIsSliding(true)}
                onSlidingComplete={() => setIsSliding(false)}
                minimumTrackTintColor={colors.pink}
                maximumTrackTintColor={colors.gray200}
                thumbTintColor={colors.pink}
              />
            </View>
          </View>
        );

      case 3:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('checkin.step3Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('checkin.step3Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('checkin.weeklyAdherence')}</Text>
              {[
                { value: '100', label: t('checkin.adherence100') },
                { value: '80-90', label: t('checkin.adherence80') },
                { value: '60-70', label: t('checkin.adherence60') },
                { value: '<60', label: t('checkin.adherenceLow') },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={adherence === option.value ? 'primary' : 'secondary'}
                  onPress={() => setAdherence(option.value)}
                  fullWidth
                  style={styles.optionButton}
                >
                  {option.label}
                </Button>
              ))}
              {errors.adherence && <Text style={styles.errorText}>{errors.adherence}</Text>}
            </View>
          </View>
        );

      case 4:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('checkin.step4Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('checkin.step4Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('checkin.selectAll')}</Text>
              {[
                { value: 'meals_outside', label: t('checkin.eventMealsOut') },
                { value: 'travel', label: t('checkin.eventTravel') },
                { value: 'illness', label: t('checkin.eventIllness') },
                { value: 'poor_sleep', label: t('checkin.eventSleep') },
                { value: 'emotional_stress', label: t('checkin.eventStress') },
                { value: 'none', label: t('checkin.eventNone') },
              ].map((event) => (
                <Button
                  key={event.value}
                  variant={events.includes(event.value) ? 'primary' : 'secondary'}
                  onPress={() => toggleEvent(event.value)}
                  fullWidth
                  style={styles.optionButton}
                >
                  {event.label}
                </Button>
              ))}
            </View>

            <Input
              label={t('checkin.additionalNotes')}
              placeholder={t('checkin.additionalNotesPlaceholder')}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>
        );

      case 5:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('checkin.step5Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('checkin.step5Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('checkin.overallFeeling')}</Text>
              {[
                { value: 'progressing', label: t('checkin.feelingGood') },
                { value: 'same', label: t('checkin.feelingSame') },
                { value: 'frustrated', label: t('checkin.feelingFrustrated') },
                { value: 'unsure', label: t('checkin.feelingUnsure') },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={perception === option.value ? 'primary' : 'secondary'}
                  onPress={() => setPerception(option.value)}
                  fullWidth
                  style={styles.optionButton}
                >
                  {option.label}
                </Button>
              ))}
              {errors.perception && <Text style={styles.errorText}>{errors.perception}</Text>}
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  if (!showForm) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Typography variant="h2" style={styles.title}>
            {t('checkin.title')}
          </Typography>
          <Typography variant="body" style={styles.subtitle}>
            {t('checkin.subtitle')}
          </Typography>

          <Card padding="lg" style={styles.card}>
            <Typography variant="h3" style={styles.cardTitle}>
              {t('checkin.nextCheckIn')}
            </Typography>
            <Text style={styles.cardValue}>{t('checkin.availableNow')}</Text>
            <Text style={styles.cardSubtitle}>
              {t('checkin.recommendedNote')}
            </Text>

            <Button onPress={() => setShowForm(true)} fullWidth style={styles.startButton}>
              {t('checkin.startCheckIn')}
            </Button>
          </Card>

          <View style={styles.section}>
            <Typography variant="h3" style={styles.sectionTitle}>
              {t('checkin.whatHappensNext')}
            </Typography>
            <Text style={styles.infoText}>
              {t('checkin.whatHappensText')}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!isSliding}
        >
          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${(step / 5) * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>{t('checkin.stepOf', { current: step, total: 5 })}</Text>
          </View>

          {/* Step Content */}
          <Card padding="lg" style={styles.card}>
            {renderStep()}
          </Card>

          {/* Navigation Buttons */}
          <View style={styles.buttonContainer}>
            <Button
              variant="secondary"
              onPress={handleBack}
              style={styles.backButton}
              disabled={loading}
            >
              {step === 1 ? t('common.cancel') : t('common.back')}
            </Button>
            {step < 5 ? (
              <Button onPress={handleNext} style={styles.nextButton}>
                {t('common.next')}
              </Button>
            ) : (
              <Button
                onPress={handleSubmit}
                loading={loading}
                disabled={loading}
                style={styles.nextButton}
              >
                {loading ? t('checkin.submitting') : t('checkin.submitCheckIn')}
              </Button>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Premium Success Modal */}
      <SuccessModal
        visible={showSuccessModal}
        title={planData.title}
        message={planData.reasoning}
        calories={planData.newCalories}
        adjustment={planData.adjustment}
        onViewPlan={() => {
          setShowSuccessModal(false);
          setShowForm(false);
          setStep(1);
          router.push('/(tabs)/nutrition');
        }}
        onClose={() => {
          setShowSuccessModal(false);
          setShowForm(false);
          setStep(1);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  title: {
    marginBottom: spacing.xs,
  },
  subtitle: {
    marginBottom: spacing.xl,
    color: colors.textSecondary,
  },
  card: {
    marginBottom: spacing.lg,
  },
  cardTitle: {
    marginBottom: spacing.xs,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  cardSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  startButton: {
    marginTop: spacing.md,
  },
  section: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  infoText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  progressContainer: {
    marginBottom: spacing.xl,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  progressText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stepTitle: {
    marginBottom: spacing.xs,
  },
  stepSubtitle: {
    marginBottom: spacing.xl,
    color: colors.textSecondary,
  },
  radioGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  optionButton: {
    marginBottom: spacing.sm,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    marginTop: spacing.xs,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
  photoSection: {
    marginTop: spacing.lg,
  },
  photoContainer: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  photoPreview: {
    width: 200,
    height: 250,
    borderRadius: 12,
    backgroundColor: colors.gray200,
    marginBottom: spacing.md,
  },
  changePhotoButton: {
    width: '100%',
  },
  sliderGroup: {
    marginBottom: spacing.xl,
  },
  sliderLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  sliderValueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sliderValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
  },
  sliderScale: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  sliderGradient: {
    borderRadius: 8,
    padding: 4,
  },
  sliderTrack: {
    backgroundColor: colors.gray100,
    borderRadius: 8,
    padding: 4,
  },
  slider: {
    width: '100%',
    height: 40,
  },
});
