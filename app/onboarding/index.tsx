/**
 * PrimeCell 7-Step Onboarding Flow
 * Collects user data and generates initial nutrition & training plan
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
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import * as storage from '../../lib/storage/secureStorage';
import { Button, Input, Typography, Card } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

type OnboardingData = {
  // Step 1: Personal Data
  age: string;
  sex: string;
  height: string;
  weight: string;
  photoUrl?: string;

  // Step 2: Goals
  primaryGoal: string;
  targetWeight: string;

  // Step 3: Lifestyle
  activityLevel: string;
  sleepHours: string;
  stressLevel: string;
  trainingSchedule: string;

  // Step 4: Training
  trainingFrequency: string;
  trainingTypes: string[];
  trainingIntensity: string;

  // Step 5: Food Preferences
  mealsPerDay: string;
  preferredCarbSources: string[];
  foodsToExclude: string[];
  digestiveDiscomfort: string;

  // Step 6: Health & Safety
  diagnosedConditions: string[];
  digestionStatus: string;
  medications: string;
  otherHealthConditions: string;

  // Step 7: Social Life & Adherence
  mealsOutsideHome: string;
  preferredPlanStructure: string;
  previousDietExperience: string;
};

export default function Onboarding() {
  const router = useRouter();
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form state
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [primaryGoal, setPrimaryGoal] = useState('');
  const [targetWeight, setTargetWeight] = useState('');

  // Step 2 conditional sub-questions
  const [waistReductionTarget, setWaistReductionTarget] = useState('');
  const [muscleGainTarget, setMuscleGainTarget] = useState('');
  const [healthAreas, setHealthAreas] = useState<string[]>([]);
  const [performanceFocus, setPerformanceFocus] = useState<string[]>([]);
  const [longevityFocus, setLongevityFocus] = useState('');

  // Step 3: Lifestyle
  const [activityLevel, setActivityLevel] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [stressLevel, setStressLevel] = useState('');
  const [trainingSchedule, setTrainingSchedule] = useState('');

  // Step 4: Training
  const [trainingFrequency, setTrainingFrequency] = useState('');
  const [trainingTypes, setTrainingTypes] = useState<string[]>([]);
  const [trainingIntensity, setTrainingIntensity] = useState('');

  // Step 5: Food Preferences
  const [dietaryType, setDietaryType] = useState('');
  const [mealsPerDay, setMealsPerDay] = useState('');
  const [preferredCarbSources, setPreferredCarbSources] = useState<string[]>([]);
  const [foodsToExclude, setFoodsToExclude] = useState<string[]>([]);
  const [digestiveDiscomfort, setDigestiveDiscomfort] = useState('');

  // Step 6: Health & Safety
  const [diagnosedConditions, setDiagnosedConditions] = useState<string[]>([]);
  const [digestionStatus, setDigestionStatus] = useState('');
  const [medications, setMedications] = useState('');
  const [otherHealthConditions, setOtherHealthConditions] = useState('');

  // Step 7: Social Life & Adherence
  const [mealsOutsideHome, setMealsOutsideHome] = useState('');
  const [preferredPlanStructure, setPreferredPlanStructure] = useState('');
  const [previousDietExperience, setPreviousDietExperience] = useState('');

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Photo upload handlers
  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.permissionRequired'), t('checkin.cameraPermission'));
      return false;
    }
    return true;
  };

  const requestMediaLibraryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.permissionRequired'), t('checkin.galleryPermission'));
      return false;
    }
    return true;
  };

  const pickImageFromCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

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
    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return;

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
      t('common.uploadBodyPhoto'),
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
      if (!age || parseInt(age) < 18 || parseInt(age) > 100) {
        newErrors.age = t('onboarding.ageError');
      }
      if (!sex) newErrors.sex = t('onboarding.sexError');
      if (!height || parseFloat(height) < 100 || parseFloat(height) > 250) {
        newErrors.height = t('onboarding.heightError');
      }
      if (!weight || parseFloat(weight) < 30 || parseFloat(weight) > 300) {
        newErrors.weight = t('onboarding.weightError');
      }
    }

    if (currentStep === 2) {
      if (!primaryGoal) newErrors.primaryGoal = t('onboarding.primaryGoalError');

      // Conditional validation based on goal
      if ((primaryGoal === 'lose_weight' || primaryGoal === 'lose_fat') &&
          (!targetWeight || parseFloat(targetWeight) < 30 || parseFloat(targetWeight) > 300)) {
        newErrors.targetWeight = t('onboarding.targetWeightError');
      }
    }

    if (currentStep === 3) {
      if (!activityLevel) newErrors.activityLevel = t('onboarding.activityError');
      if (!sleepHours) newErrors.sleepHours = t('onboarding.sleepError');
      if (!stressLevel) newErrors.stressLevel = t('onboarding.stressError');
    }

    if (currentStep === 4) {
      if (!trainingFrequency) newErrors.trainingFrequency = t('onboarding.trainingFreqError');
      if (!trainingIntensity) newErrors.trainingIntensity = t('onboarding.trainingIntensityError');
    }

    if (currentStep === 5) {
      if (!dietaryType) newErrors.dietaryType = t('onboarding.dietaryTypeError');
      if (!mealsPerDay) newErrors.mealsPerDay = t('onboarding.mealsPerDayError');
    }

    if (currentStep === 6) {
      if (!digestionStatus) newErrors.digestionStatus = t('onboarding.digestionError');
    }

    if (currentStep === 7) {
      if (!mealsOutsideHome) newErrors.mealsOutsideHome = t('onboarding.mealsOutError');
      if (!preferredPlanStructure) newErrors.preferredPlanStructure = t('onboarding.planStructureError');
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
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(step)) return;

    setLoading(true);

    try {
      const token = await storage.getItem('authToken');

      const onboardingData = {
        age: parseInt(age),
        sex,
        height: parseFloat(height),
        weight: parseFloat(weight),
        photoUrl: photoUri || undefined,
        primaryGoal,
        goalSpecific: {
          targetWeight: targetWeight ? parseFloat(targetWeight) : undefined,
          waistReductionTarget: waistReductionTarget || undefined,
          muscleGainTarget: muscleGainTarget || undefined,
          healthAreas: healthAreas.length > 0 ? healthAreas : undefined,
          performanceFocus: performanceFocus.length > 0 ? performanceFocus : undefined,
          longevityFocus: longevityFocus || undefined,
        },
        lifestyle: {
          activityLevel,
          sleepHours,
          stressLevel,
          trainingSchedule,
        },
        training: {
          trainingFrequency,
          trainingTypes,
          trainingIntensity,
        },
        foodPreferences: {
          dietaryType,
          mealsPerDay,
          preferredCarbSources,
          foodsToExclude,
          dietaryRestrictions: foodsToExclude,
          digestiveDiscomfort,
        },
        healthInfo: {
          diagnosedConditions,
          digestionStatus,
          medications,
          otherHealthConditions,
        },
        adherence: {
          mealsOutsideHome,
          preferredPlanStructure,
          previousDietExperience,
        },
      };

      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';
      const response = await fetch(`${apiUrl}/onboarding/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(onboardingData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Onboarding failed');
      }

      const data = await response.json();
      console.log('✅ Onboarding complete, plan generated:', data.data.initialPlan);

      // Mark onboarding as complete
      await storage.setItem('onboardingComplete', 'true');

      // Navigate to dashboard
      Alert.alert(
        t('onboarding.successTitle'),
        t('onboarding.successMsg', {
          calories: data.data.initialPlan.nutritionPlan.dailyGuidelines.calories,
          protein: data.data.initialPlan.nutritionPlan.dailyGuidelines.protein,
        }),
        [
          {
            text: t('onboarding.viewPlan'),
            onPress: () => router.replace('/(tabs)/dashboard'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('onboarding.submitError'));
      console.error('Onboarding error:', error);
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
              {t('onboarding.step1Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step1Subtitle')}
            </Typography>

            <Input
              label={t('onboarding.ageLabel')}
              placeholder={t('onboarding.agePlaceholder')}
              value={age}
              onChangeText={setAge}
              error={errors.age}
              keyboardType="numeric"
            />

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.sexLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={sex === 'male' ? 'primary' : 'secondary'}
                  onPress={() => setSex('male')}
                  style={styles.radioButton}
                >
                  {t('onboarding.sexMale')}
                </Button>
                <Button
                  variant={sex === 'female' ? 'primary' : 'secondary'}
                  onPress={() => setSex('female')}
                  style={styles.radioButton}
                >
                  {t('onboarding.sexFemale')}
                </Button>
              </View>
              {errors.sex && <Text style={styles.errorText}>{errors.sex}</Text>}
            </View>

            <Input
              label={t('onboarding.heightLabel')}
              placeholder={t('onboarding.heightPlaceholder')}
              value={height}
              onChangeText={setHeight}
              error={errors.height}
              keyboardType="numeric"
            />

            <Input
              label={t('onboarding.weightLabel')}
              placeholder={t('onboarding.weightPlaceholder')}
              value={weight}
              onChangeText={setWeight}
              error={errors.weight}
              keyboardType="numeric"
            />

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.photoLabel')}</Text>
              <Typography variant="body" style={[styles.stepSubtitle, { fontSize: 14, marginBottom: spacing.sm }]}>
                {t('onboarding.photoSubtitle')}
              </Typography>

              {photoUri ? (
                <View style={styles.photoContainer}>
                  <Image
                    source={{ uri: photoUri }}
                    style={styles.photoPreview}
                    resizeMode="cover"
                  />
                  <Button
                    variant="secondary"
                    onPress={showImagePickerOptions}
                    style={styles.changePhotoButton}
                  >
                    {t('common.changePhoto')}
                  </Button>
                </View>
              ) : (
                <Button
                  variant="secondary"
                  onPress={showImagePickerOptions}
                  fullWidth
                >
                  {t('common.uploadBodyPhoto')}
                </Button>
              )}
            </View>
          </View>
        );

      case 2:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('onboarding.step2Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step2Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.primaryGoalLabel')}</Text>
              <Button
                variant={primaryGoal === 'lose_fat' ? 'primary' : 'secondary'}
                onPress={() => setPrimaryGoal('lose_fat')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.goalLoseFat')}
              </Button>
              <Button
                variant={primaryGoal === 'lose_weight' ? 'primary' : 'secondary'}
                onPress={() => setPrimaryGoal('lose_weight')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.goalLoseWeight')}
              </Button>
              <Button
                variant={primaryGoal === 'gain_muscle' ? 'primary' : 'secondary'}
                onPress={() => setPrimaryGoal('gain_muscle')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.goalGainMuscle')}
              </Button>
              <Button
                variant={primaryGoal === 'health_energy' ? 'primary' : 'secondary'}
                onPress={() => setPrimaryGoal('health_energy')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.goalHealthEnergy')}
              </Button>
              <Button
                variant={primaryGoal === 'performance' ? 'primary' : 'secondary'}
                onPress={() => setPrimaryGoal('performance')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.goalPerformance')}
              </Button>
              <Button
                variant={primaryGoal === 'longevity' ? 'primary' : 'secondary'}
                onPress={() => setPrimaryGoal('longevity')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.goalLongevity')}
              </Button>
              {errors.primaryGoal && <Text style={styles.errorText}>{errors.primaryGoal}</Text>}
            </View>

            {/* Conditional sub-questions based on goal */}
            {primaryGoal === 'lose_fat' && (
              <View style={styles.radioGroup}>
                <Text style={styles.label}>{t('onboarding.waistReductionLabel')}</Text>
                <Button
                  variant={waistReductionTarget === '2-4cm' ? 'primary' : 'secondary'}
                  onPress={() => setWaistReductionTarget('2-4cm')}
                  fullWidth
                  style={styles.goalButton}
                >
                  2-4 cm
                </Button>
                <Button
                  variant={waistReductionTarget === '5-8cm' ? 'primary' : 'secondary'}
                  onPress={() => setWaistReductionTarget('5-8cm')}
                  fullWidth
                  style={styles.goalButton}
                >
                  5-8 cm
                </Button>
                <Button
                  variant={waistReductionTarget === '9+cm' ? 'primary' : 'secondary'}
                  onPress={() => setWaistReductionTarget('9+cm')}
                  fullWidth
                  style={styles.goalButton}
                >
                  9+ cm
                </Button>
                <Button
                  variant={waistReductionTarget === 'ai_recommend' ? 'primary' : 'secondary'}
                  onPress={() => setWaistReductionTarget('ai_recommend')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.muscleGainAi')}
                </Button>
              </View>
            )}

            {(primaryGoal === 'lose_weight' || primaryGoal === 'lose_fat') && (
              <Input
                label={t('onboarding.targetWeightLabel')}
                placeholder={t('onboarding.targetWeightPlaceholder')}
                value={targetWeight}
                onChangeText={setTargetWeight}
                error={errors.targetWeight}
                keyboardType="numeric"
              />
            )}

            {primaryGoal === 'gain_muscle' && (
              <View style={styles.radioGroup}>
                <Text style={styles.label}>{t('onboarding.muscleGainLabel')}</Text>
                <Button
                  variant={muscleGainTarget === 'moderate' ? 'primary' : 'secondary'}
                  onPress={() => setMuscleGainTarget('moderate')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.muscleGainModerate')}
                </Button>
                <Button
                  variant={muscleGainTarget === 'aggressive' ? 'primary' : 'secondary'}
                  onPress={() => setMuscleGainTarget('aggressive')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.muscleGainAggressive')}
                </Button>
                <Button
                  variant={muscleGainTarget === 'ai_recommend' ? 'primary' : 'secondary'}
                  onPress={() => setMuscleGainTarget('ai_recommend')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.muscleGainAi')}
                </Button>
              </View>
            )}

            {primaryGoal === 'health_energy' && (
              <View style={styles.radioGroup}>
                <Text style={styles.label}>{t('onboarding.healthAreasLabel')}</Text>
                {['Digestion', 'Sleep quality', 'Energy levels', 'Mental clarity', 'Inflammation'].map((area) => (
                  <Button
                    key={area}
                    variant={healthAreas.includes(area) ? 'primary' : 'secondary'}
                    onPress={() => {
                      if (healthAreas.includes(area)) {
                        setHealthAreas(healthAreas.filter(a => a !== area));
                      } else {
                        setHealthAreas([...healthAreas, area]);
                      }
                    }}
                    fullWidth
                    style={styles.goalButton}
                  >
                    {area}
                  </Button>
                ))}
              </View>
            )}

            {primaryGoal === 'performance' && (
              <View style={styles.radioGroup}>
                <Text style={styles.label}>{t('onboarding.performanceFocusLabel')}</Text>
                {['Strength', 'Endurance', 'Power', 'Speed', 'Recovery'].map((focus) => (
                  <Button
                    key={focus}
                    variant={performanceFocus.includes(focus) ? 'primary' : 'secondary'}
                    onPress={() => {
                      if (performanceFocus.includes(focus)) {
                        setPerformanceFocus(performanceFocus.filter(f => f !== focus));
                      } else {
                        setPerformanceFocus([...performanceFocus, focus]);
                      }
                    }}
                    fullWidth
                    style={styles.goalButton}
                  >
                    {focus}
                  </Button>
                ))}
              </View>
            )}

            {primaryGoal === 'longevity' && (
              <View style={styles.radioGroup}>
                <Text style={styles.label}>{t('onboarding.longevityFocusLabel')}</Text>
                <Button
                  variant={longevityFocus === 'cardiovascular' ? 'primary' : 'secondary'}
                  onPress={() => setLongevityFocus('cardiovascular')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.longevityCardiovascular')}
                </Button>
                <Button
                  variant={longevityFocus === 'metabolic' ? 'primary' : 'secondary'}
                  onPress={() => setLongevityFocus('metabolic')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.longevityMetabolic')}
                </Button>
                <Button
                  variant={longevityFocus === 'bone_density' ? 'primary' : 'secondary'}
                  onPress={() => setLongevityFocus('bone_density')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.longevityBone')}
                </Button>
                <Button
                  variant={longevityFocus === 'overall' ? 'primary' : 'secondary'}
                  onPress={() => setLongevityFocus('overall')}
                  fullWidth
                  style={styles.goalButton}
                >
                  {t('onboarding.longevityOverall')}
                </Button>
              </View>
            )}
          </View>
        );

      case 3:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('onboarding.step3Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step3Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.workTypeLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={activityLevel === 'sedentary' ? 'primary' : 'secondary'}
                  onPress={() => setActivityLevel('sedentary')}
                  style={styles.radioButton}
                >
                  {t('onboarding.workSedentary')}
                </Button>
                <Button
                  variant={activityLevel === 'mixed' ? 'primary' : 'secondary'}
                  onPress={() => setActivityLevel('mixed')}
                  style={styles.radioButton}
                >
                  {t('onboarding.workMixed')}
                </Button>
                <Button
                  variant={activityLevel === 'active' ? 'primary' : 'secondary'}
                  onPress={() => setActivityLevel('active')}
                  style={styles.radioButton}
                >
                  {t('onboarding.workActive')}
                </Button>
              </View>
              {errors.activityLevel && <Text style={styles.errorText}>{errors.activityLevel}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.sleepLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={sleepHours === '<6h' ? 'primary' : 'secondary'}
                  onPress={() => setSleepHours('<6h')}
                  style={styles.radioButton}
                >
                  &lt;6h
                </Button>
                <Button
                  variant={sleepHours === '6-7h' ? 'primary' : 'secondary'}
                  onPress={() => setSleepHours('6-7h')}
                  style={styles.radioButton}
                >
                  6-7h
                </Button>
                <Button
                  variant={sleepHours === '7-8h' ? 'primary' : 'secondary'}
                  onPress={() => setSleepHours('7-8h')}
                  style={styles.radioButton}
                >
                  7-8h
                </Button>
                <Button
                  variant={sleepHours === '8h+' ? 'primary' : 'secondary'}
                  onPress={() => setSleepHours('8h+')}
                  style={styles.radioButton}
                >
                  8h+
                </Button>
              </View>
              {errors.sleepHours && <Text style={styles.errorText}>{errors.sleepHours}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.stressLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={stressLevel === 'low' ? 'primary' : 'secondary'}
                  onPress={() => setStressLevel('low')}
                  style={styles.radioButton}
                >
                  {t('onboarding.stressLow')}
                </Button>
                <Button
                  variant={stressLevel === 'moderate' ? 'primary' : 'secondary'}
                  onPress={() => setStressLevel('moderate')}
                  style={styles.radioButton}
                >
                  {t('onboarding.stressModerate')}
                </Button>
                <Button
                  variant={stressLevel === 'high' ? 'primary' : 'secondary'}
                  onPress={() => setStressLevel('high')}
                  style={styles.radioButton}
                >
                  {t('onboarding.stressHigh')}
                </Button>
              </View>
              {errors.stressLevel && <Text style={styles.errorText}>{errors.stressLevel}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.scheduleLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={trainingSchedule === 'morning' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingSchedule('morning')}
                  style={styles.radioButton}
                >
                  {t('onboarding.scheduleMorning')}
                </Button>
                <Button
                  variant={trainingSchedule === 'afternoon' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingSchedule('afternoon')}
                  style={styles.radioButton}
                >
                  {t('onboarding.scheduleAfternoon')}
                </Button>
                <Button
                  variant={trainingSchedule === 'evening' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingSchedule('evening')}
                  style={styles.radioButton}
                >
                  {t('onboarding.scheduleEvening')}
                </Button>
                <Button
                  variant={trainingSchedule === 'none' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingSchedule('none')}
                  style={styles.radioButton}
                >
                  {t('onboarding.scheduleNone')}
                </Button>
              </View>
            </View>
          </View>
        );

      case 4:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('onboarding.step4Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step4Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.trainingFreqLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={trainingFrequency === 'none' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingFrequency('none')}
                  style={styles.radioButton}
                >
                  {t('onboarding.trainingFreqNone')}
                </Button>
                <Button
                  variant={trainingFrequency === '1-2x' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingFrequency('1-2x')}
                  style={styles.radioButton}
                >
                  1-2x/week
                </Button>
                <Button
                  variant={trainingFrequency === '3-4x' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingFrequency('3-4x')}
                  style={styles.radioButton}
                >
                  3-4x/week
                </Button>
                <Button
                  variant={trainingFrequency === '5+x' ? 'primary' : 'secondary'}
                  onPress={() => setTrainingFrequency('5+x')}
                  style={styles.radioButton}
                >
                  5+x/week
                </Button>
              </View>
              {errors.trainingFrequency && <Text style={styles.errorText}>{errors.trainingFrequency}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.trainingTypeLabel')}</Text>
              {['Weights', 'Home workouts', 'HIIT', 'Cardio', 'Walking'].map((type) => (
                <Button
                  key={type}
                  variant={trainingTypes.includes(type) ? 'primary' : 'secondary'}
                  onPress={() => {
                    if (trainingTypes.includes(type)) {
                      setTrainingTypes(trainingTypes.filter(tt => tt !== type));
                    } else {
                      setTrainingTypes([...trainingTypes, type]);
                    }
                  }}
                  fullWidth
                  style={styles.goalButton}
                >
                  {type}
                </Button>
              ))}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.trainingIntensityLabel')}</Text>
              <Button
                variant={trainingIntensity === 'light' ? 'primary' : 'secondary'}
                onPress={() => setTrainingIntensity('light')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.trainingIntensityLight')}
              </Button>
              <Button
                variant={trainingIntensity === 'moderate' ? 'primary' : 'secondary'}
                onPress={() => setTrainingIntensity('moderate')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.trainingIntensityModerate')}
              </Button>
              <Button
                variant={trainingIntensity === 'intense' ? 'primary' : 'secondary'}
                onPress={() => setTrainingIntensity('intense')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.trainingIntensityIntense')}
              </Button>
              {errors.trainingIntensity && <Text style={styles.errorText}>{errors.trainingIntensity}</Text>}
            </View>
          </View>
        );

      case 5:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('onboarding.step5Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step5Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.dietaryTypeLabel')}</Text>
              {[
                { value: 'omnivore', label: t('onboarding.dietOmnivore'), desc: t('onboarding.dietOmnivoreDesc') },
                { value: 'pescatarian', label: t('onboarding.dietPescatarian'), desc: t('onboarding.dietPescatarianDesc') },
                { value: 'vegetarian', label: t('onboarding.dietVegetarian'), desc: t('onboarding.dietVegetarianDesc') },
                { value: 'vegan', label: t('onboarding.dietVegan'), desc: t('onboarding.dietVeganDesc') },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={dietaryType === option.value ? 'primary' : 'secondary'}
                  onPress={() => {
                    setDietaryType(option.value);
                    // Auto-populate exclusions based on dietary type
                    if (option.value === 'vegan') {
                      setFoodsToExclude(['Red meat', 'Fish', 'Dairy', 'Eggs']);
                    } else if (option.value === 'vegetarian') {
                      setFoodsToExclude(['Red meat', 'Fish']);
                    } else if (option.value === 'pescatarian') {
                      setFoodsToExclude(['Red meat']);
                    } else {
                      setFoodsToExclude([]);
                    }
                  }}
                  fullWidth
                  style={styles.goalButton}
                >
                  {option.label} — {option.desc}
                </Button>
              ))}
              {errors.dietaryType && <Text style={styles.errorText}>{errors.dietaryType}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.mealsPerDayLabel')}</Text>
              <View style={styles.radioButtons}>
                <Button
                  variant={mealsPerDay === '3' ? 'primary' : 'secondary'}
                  onPress={() => setMealsPerDay('3')}
                  style={styles.radioButton}
                >
                  3
                </Button>
                <Button
                  variant={mealsPerDay === '4' ? 'primary' : 'secondary'}
                  onPress={() => setMealsPerDay('4')}
                  style={styles.radioButton}
                >
                  4
                </Button>
                <Button
                  variant={mealsPerDay === '5' ? 'primary' : 'secondary'}
                  onPress={() => setMealsPerDay('5')}
                  style={styles.radioButton}
                >
                  5
                </Button>
                <Button
                  variant={mealsPerDay === 'varies' ? 'primary' : 'secondary'}
                  onPress={() => setMealsPerDay('varies')}
                  style={styles.radioButton}
                >
                  {t('onboarding.mealsVaries')}
                </Button>
              </View>
              {errors.mealsPerDay && <Text style={styles.errorText}>{errors.mealsPerDay}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.carbSourcesLabel')}</Text>
              {['Rice', 'Pasta', 'Bread', 'Potatoes', 'Oats', 'Fruits'].map((carb) => (
                <Button
                  key={carb}
                  variant={preferredCarbSources.includes(carb) ? 'primary' : 'secondary'}
                  onPress={() => {
                    if (preferredCarbSources.includes(carb)) {
                      setPreferredCarbSources(preferredCarbSources.filter(c => c !== carb));
                    } else {
                      setPreferredCarbSources([...preferredCarbSources, carb]);
                    }
                  }}
                  fullWidth
                  style={styles.goalButton}
                >
                  {carb}
                </Button>
              ))}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.foodsExcludeLabel')}</Text>
              {['Dairy', 'Gluten', 'Red meat', 'Fish', 'Eggs', 'Nuts'].map((food) => (
                <Button
                  key={food}
                  variant={foodsToExclude.includes(food) ? 'primary' : 'secondary'}
                  onPress={() => {
                    if (foodsToExclude.includes(food)) {
                      setFoodsToExclude(foodsToExclude.filter(f => f !== food));
                    } else {
                      setFoodsToExclude([...foodsToExclude, food]);
                    }
                  }}
                  fullWidth
                  style={styles.goalButton}
                >
                  {food}
                </Button>
              ))}
            </View>

            <Input
              label={t('onboarding.digestiveLabel')}
              placeholder={t('onboarding.digestivePlaceholder')}
              value={digestiveDiscomfort}
              onChangeText={setDigestiveDiscomfort}
              multiline
            />
          </View>
        );

      case 6:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('onboarding.step6Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step6Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.conditionsLabel')}</Text>
              {['Diabetes', 'Hypertension', 'Thyroid issues', 'PCOS', 'None'].map((condition) => (
                <Button
                  key={condition}
                  variant={diagnosedConditions.includes(condition) ? 'primary' : 'secondary'}
                  onPress={() => {
                    if (diagnosedConditions.includes(condition)) {
                      setDiagnosedConditions(diagnosedConditions.filter(c => c !== condition));
                    } else {
                      setDiagnosedConditions([...diagnosedConditions, condition]);
                    }
                  }}
                  fullWidth
                  style={styles.goalButton}
                >
                  {condition}
                </Button>
              ))}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.digestionLabel')}</Text>
              <Button
                variant={digestionStatus === 'normal' ? 'primary' : 'secondary'}
                onPress={() => setDigestionStatus('normal')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.digestionNormal')}
              </Button>
              <Button
                variant={digestionStatus === 'constipation' ? 'primary' : 'secondary'}
                onPress={() => setDigestionStatus('constipation')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.digestionConstipation')}
              </Button>
              <Button
                variant={digestionStatus === 'gas' ? 'primary' : 'secondary'}
                onPress={() => setDigestionStatus('gas')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.digestionGas')}
              </Button>
              <Button
                variant={digestionStatus === 'reflux' ? 'primary' : 'secondary'}
                onPress={() => setDigestionStatus('reflux')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.digestionReflux')}
              </Button>
              {errors.digestionStatus && <Text style={styles.errorText}>{errors.digestionStatus}</Text>}
            </View>

            <Input
              label={t('onboarding.medicationsLabel')}
              placeholder={t('onboarding.medicationsPlaceholder')}
              value={medications}
              onChangeText={setMedications}
              multiline
            />

            <Input
              label={t('onboarding.otherHealthLabel')}
              placeholder={t('onboarding.otherHealthPlaceholder')}
              value={otherHealthConditions}
              onChangeText={setOtherHealthConditions}
              multiline
            />
          </View>
        );

      case 7:
        return (
          <View>
            <Typography variant="h2" style={styles.stepTitle}>
              {t('onboarding.step7Title')}
            </Typography>
            <Typography variant="body" style={styles.stepSubtitle}>
              {t('onboarding.step7Subtitle')}
            </Typography>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.mealsOutLabel')}</Text>
              <Button
                variant={mealsOutsideHome === 'none' ? 'primary' : 'secondary'}
                onPress={() => setMealsOutsideHome('none')}
                fullWidth
                style={styles.goalButton}
              >
                {t('common.none')}
              </Button>
              <Button
                variant={mealsOutsideHome === '1-2' ? 'primary' : 'secondary'}
                onPress={() => setMealsOutsideHome('1-2')}
                fullWidth
                style={styles.goalButton}
              >
                1-2
              </Button>
              <Button
                variant={mealsOutsideHome === '3-4' ? 'primary' : 'secondary'}
                onPress={() => setMealsOutsideHome('3-4')}
                fullWidth
                style={styles.goalButton}
              >
                3-4
              </Button>
              <Button
                variant={mealsOutsideHome === '5+' ? 'primary' : 'secondary'}
                onPress={() => setMealsOutsideHome('5+')}
                fullWidth
                style={styles.goalButton}
              >
                5+
              </Button>
              {errors.mealsOutsideHome && <Text style={styles.errorText}>{errors.mealsOutsideHome}</Text>}
            </View>

            <View style={styles.radioGroup}>
              <Text style={styles.label}>{t('onboarding.planStructureLabel')}</Text>
              <Button
                variant={preferredPlanStructure === 'disciplined' ? 'primary' : 'secondary'}
                onPress={() => setPreferredPlanStructure('disciplined')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.planStructureDisciplined')}
              </Button>
              <Button
                variant={preferredPlanStructure === 'balanced' ? 'primary' : 'secondary'}
                onPress={() => setPreferredPlanStructure('balanced')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.planStructureBalanced')}
              </Button>
              <Button
                variant={preferredPlanStructure === 'flexible' ? 'primary' : 'secondary'}
                onPress={() => setPreferredPlanStructure('flexible')}
                fullWidth
                style={styles.goalButton}
              >
                {t('onboarding.planStructureFlexible')}
              </Button>
              {errors.preferredPlanStructure && <Text style={styles.errorText}>{errors.preferredPlanStructure}</Text>}
            </View>

            <Input
              label={t('onboarding.dietExperienceLabel')}
              placeholder={t('onboarding.dietExperiencePlaceholder')}
              value={previousDietExperience}
              onChangeText={setPreviousDietExperience}
              multiline
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${(step / 7) * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>{t('onboarding.stepOf', { current: step })}</Text>
          </View>

          {/* Step Content */}
          <Card padding="lg" style={styles.card}>
            {renderStep()}
          </Card>

          {/* Navigation Buttons */}
          <View style={styles.buttonContainer}>
            {step > 1 && (
              <Button
                variant="secondary"
                onPress={handleBack}
                style={styles.backButton}
                disabled={loading}
              >
                {t('common.back')}
              </Button>
            )}
            {step < 7 ? (
              <Button
                onPress={handleNext}
                style={styles.nextButton}
              >
                {t('common.next')}
              </Button>
            ) : (
              <Button
                onPress={handleSubmit}
                loading={loading}
                disabled={loading}
                style={styles.nextButton}
              >
                {loading ? t('onboarding.generating') : t('onboarding.generatePlan')}
              </Button>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  card: {
    marginBottom: spacing.xl,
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
  radioButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'flex-start',
  },
  radioButton: {
    minWidth: 150,
    flex: 0,
  },
  goalButton: {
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
});
