import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  StatusBar, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  Animated, 
  Alert, 
  Dimensions, 
  Modal, 
  Switch, 
  RefreshControl, 
  useColorScheme, 
  TouchableWithoutFeedback,
  PanResponder,
  ActivityIndicator,
  LayoutAnimation,
  UIManager,
  AppState,
  Easing,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Line, Circle, Rect, Text as SvgText, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Localization from 'expo-localization';
import { Picker } from '@react-native-picker/picker';
import { 
  useFonts, 
  Inter_400Regular, 
  Inter_600SemiBold, 
  Inter_700Bold, 
  Inter_900Black 
} from '@expo-google-fonts/inter';
import { DancingScript_400Regular, DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pedometer } from 'expo-sensors';
import AppleHealthKit from 'react-native-health';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const { width } = Dimensions.get('window');

const COUNTRY_LIST = [
  { code: 'US', name: 'United States', dial_code: '1', mask: '(999) 999-9999' },
  { code: 'CA', name: 'Canada', dial_code: '1', mask: '(999) 999-9999' },
  { code: 'GB', name: 'United Kingdom', dial_code: '44', mask: '9999 999999' },
  { code: 'IN', name: 'India', dial_code: '91', mask: '99999 99999' },
  { code: 'AU', name: 'Australia', dial_code: '61', mask: '999 999 999' },
  { code: 'DE', name: 'Germany', dial_code: '49', mask: '9999 9999999' },
  { code: 'JP', name: 'Japan', dial_code: '81', mask: '99 9999 9999' },
  { code: 'FR', name: 'France', dial_code: '33', mask: '9 99 99 99 99' },
  { code: 'BR', name: 'Brazil', dial_code: '55', mask: '(99) 99999-9999' },
  { code: 'MX', name: 'Mexico', dial_code: '52', mask: '(99) 9999-9999' },
  { code: 'RU', name: 'Russia', dial_code: '7', mask: '(999) 999-99-99' },
  { code: 'IT', name: 'Italy', dial_code: '39', mask: '999 999 9999' },
  { code: 'ES', name: 'Spain', dial_code: '34', mask: '999 99 99 99' },
  { code: 'KR', name: 'South Korea', dial_code: '82', mask: '99-9999-9999' },
  { code: 'CN', name: 'China', dial_code: '86', mask: '999 9999 9999' },
];

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const getFlagEmoji = (countryCode) => countryCode.toUpperCase().replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));

const getEndOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  // Week ends at 12 am on Sunday (Start of Sunday)
  // If today is Sunday, the week ends next Sunday.
  const diff = d.getDate() + (7 - day);
  const target = new Date(d.setDate(diff));
  target.setHours(0, 0, 0, 0);
  return target;
};

// COMMON FOODS DATABASE (Fallback for generic items)
const COMMON_FOODS = [
  { product_name: 'Apple (Medium)', nutriments: { 'energy-kcal_100g': 95, 'proteins_100g': 0.5, 'carbohydrates_100g': 25, 'fat_100g': 0.3 } },
  { product_name: 'Banana (Medium)', nutriments: { 'energy-kcal_100g': 105, 'proteins_100g': 1.3, 'carbohydrates_100g': 27, 'fat_100g': 0.4 } },
  { product_name: 'Orange (Medium)', nutriments: { 'energy-kcal_100g': 62, 'proteins_100g': 1.2, 'carbohydrates_100g': 15, 'fat_100g': 0.2 } },
  { product_name: 'Strawberry (1 cup)', nutriments: { 'energy-kcal_100g': 49, 'proteins_100g': 1, 'carbohydrates_100g': 12, 'fat_100g': 0.5 } },
  { product_name: 'Blueberries (1 cup)', nutriments: { 'energy-kcal_100g': 84, 'proteins_100g': 1.1, 'carbohydrates_100g': 21, 'fat_100g': 0.5 } },
  { product_name: 'Avocado (Half)', nutriments: { 'energy-kcal_100g': 160, 'proteins_100g': 2, 'carbohydrates_100g': 8.5, 'fat_100g': 14.7 } },
  { product_name: 'Chicken Breast (100g)', nutriments: { 'energy-kcal_100g': 165, 'proteins_100g': 31, 'carbohydrates_100g': 0, 'fat_100g': 3.6 } },
  { product_name: 'Egg (Large)', nutriments: { 'energy-kcal_100g': 78, 'proteins_100g': 6, 'carbohydrates_100g': 0.6, 'fat_100g': 5 } },
  { product_name: 'White Rice (1 cup cooked)', nutriments: { 'energy-kcal_100g': 205, 'proteins_100g': 4.3, 'carbohydrates_100g': 45, 'fat_100g': 0.4 } },
  { product_name: 'Brown Rice (1 cup cooked)', nutriments: { 'energy-kcal_100g': 216, 'proteins_100g': 5, 'carbohydrates_100g': 45, 'fat_100g': 1.8 } },
  { product_name: 'Potato (Medium)', nutriments: { 'energy-kcal_100g': 163, 'proteins_100g': 4.3, 'carbohydrates_100g': 37, 'fat_100g': 0.2 } },
  { product_name: 'Sweet Potato (Medium)', nutriments: { 'energy-kcal_100g': 103, 'proteins_100g': 2.3, 'carbohydrates_100g': 24, 'fat_100g': 0.2 } },
  { product_name: 'Broccoli (1 cup)', nutriments: { 'energy-kcal_100g': 31, 'proteins_100g': 2.6, 'carbohydrates_100g': 6, 'fat_100g': 0.3 } },
  { product_name: 'Spinach (1 cup raw)', nutriments: { 'energy-kcal_100g': 7, 'proteins_100g': 0.9, 'carbohydrates_100g': 1.1, 'fat_100g': 0.1 } },
  { product_name: 'Almonds (1 oz)', nutriments: { 'energy-kcal_100g': 164, 'proteins_100g': 6, 'carbohydrates_100g': 6, 'fat_100g': 14 } },
  { product_name: 'Oats (1/2 cup dry)', nutriments: { 'energy-kcal_100g': 150, 'proteins_100g': 5, 'carbohydrates_100g': 27, 'fat_100g': 3 } },
  { product_name: 'Milk (1 cup)', nutriments: { 'energy-kcal_100g': 149, 'proteins_100g': 8, 'carbohydrates_100g': 12, 'fat_100g': 8 } },
  { product_name: 'Salmon (100g)', nutriments: { 'energy-kcal_100g': 208, 'proteins_100g': 20, 'carbohydrates_100g': 0, 'fat_100g': 13 } },
];

// MODERN THEME DEFINITIONS
const themes = {
  dark: {
    mode: 'dark',
    background: '#000000', // True Black
    surface: 'rgba(28, 28, 30, 0.6)', // Glassy surface
    surfaceHighlight: 'rgba(255, 255, 255, 0.08)', // Glassy highlight
    text: '#ECEDEE',       // Off-white for reduced eye strain
    subtext: '#A1A1AA',    // Zinc 400
    primary: '#0A84FF',    // iOS Blue Dark
    primaryLight: '#5AC8FA', 
    secondary: '#30D158',  // iOS Green Dark
    accent: '#FF453A',     // iOS Red Dark
    border: 'rgba(255, 255, 255, 0.15)', // Glass border
    inputBg: 'rgba(39, 39, 42, 0.8)',    
    cardShadow: '#000',
    shadowOpacity: 0.6,    // Stronger shadow
    underlineColor: 'rgba(255,255,255,0.5)',
    gradientColors: ['rgba(44, 44, 46, 0.75)', 'rgba(28, 28, 30, 0.75)'], // Glassy gradient
    bgGradient: ['#2C3E50', '#000000'], // Subtle dark background gradient
  },
  light: {
    mode: 'light',
    background: '#F2F2F7', // iOS System Gray 6
    surface: 'rgba(255, 255, 255, 0.75)', // Glassy surface
    surfaceHighlight: 'rgba(255, 255, 255, 0.5)', // Glassy highlight
    text: '#0F172A',       // Slate 900
    subtext: '#64748B',    // Slate 500
    primary: '#007AFF',    // Blue
    primaryLight: '#5AC8FA', // Light Blue
    secondary: '#34C759',  // Green
    accent: '#FF3B30',     // Red
    border: 'rgba(255, 255, 255, 0.6)', // Glass border
    inputBg: 'rgba(255, 255, 255, 0.8)', // Semi-transparent inputs
    cardShadow: '#000',
    shadowOpacity: 0.2,    // Defined shadow opacity
    underlineColor: 'rgba(0,0,0,0.5)',
    gradientColors: ['rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0.65)'], // Glassy gradient
    bgGradient: ['#FFFFFF', '#E2E8F0'], // Subtle light background gradient
  }
};

const WalkingMan = ({ color }) => {
  const xAnim = useRef(new Animated.Value(0)).current;
  const yAnim = useRef(new Animated.Value(0)).current;
  const rotAnim = useRef(new Animated.Value(0)).current;
  const [facing, setFacing] = useState(1);

  useEffect(() => {
    let isMounted = true;
    let currentX = 0;

    const animate = () => {
      if (!isMounted) return;

      const destX = Math.random() * 60;
      const dist = Math.abs(destX - currentX);
      const isRunning = Math.random() > 0.5;
      const duration = dist * (isRunning ? 15 : 40);
      
      if (dist < 10) {
        setTimeout(animate, 500);
        return;
      }

      setFacing(destX > currentX ? 1 : -1);

      const bob = Animated.loop(
        Animated.sequence([
          Animated.timing(yAnim, {
            toValue: -4,
            duration: isRunning ? 100 : 200,
            useNativeDriver: true,
            easing: Easing.linear
          }),
          Animated.timing(yAnim, {
            toValue: 0,
            duration: isRunning ? 100 : 200,
            useNativeDriver: true,
            easing: Easing.linear
          })
        ])
      );
      
      const rock = Animated.loop(
        Animated.sequence([
          Animated.timing(rotAnim, {
            toValue: 1,
            duration: isRunning ? 100 : 200,
            useNativeDriver: true,
            easing: Easing.linear
          }),
          Animated.timing(rotAnim, {
            toValue: -1,
            duration: isRunning ? 100 : 200,
            useNativeDriver: true,
            easing: Easing.linear
          })
        ])
      );

      bob.start();
      rock.start();

      Animated.timing(xAnim, {
        toValue: destX,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.linear
      }).start(() => {
        bob.stop();
        rock.stop();
        yAnim.setValue(0);
        rotAnim.setValue(0);
        currentX = destX;
        if (isMounted) {
          setTimeout(animate, Math.random() * 2000 + 500);
        }
      });
    };

    setTimeout(animate, 500);
    return () => { isMounted = false; };
  }, []);

  const rotation = rotAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-20deg', '20deg']
  });

  return (
    <View style={{ width: 90, height: 30 }}>
      <Animated.View style={{
        position: 'absolute',
        left: 0,
        transform: [
          { translateX: xAnim },
          { translateY: yAnim },
          { scaleX: facing },
          { rotate: rotation }
        ]
      }}>
        <Ionicons name="walk" size={24} color={color} />
      </Animated.View>
    </View>
  );
};

const LogCardItem = ({ meal, theme, styles, mealMacros, onViewLog, onAddFood, index }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <Animated.View
      style={[
        { 
          opacity: fadeAnim,
        }
      ]}
    >
      <LinearGradient
        colors={theme.gradientColors}
        style={[
          styles.logCard, 
          { flexDirection: 'column', alignItems: 'stretch', paddingHorizontal: 14, paddingBottom: 20, paddingTop: 14, borderRadius: 24 }
        ]}
      >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name={meal.icon} size={22} color={meal.color} style={{ marginRight: 8 }} />
            <Text style={[styles.logCardTitle, { fontSize: 18 }]}>{meal.name}</Text>
          </View>
          <Text style={{ fontSize: 13, color: theme.subtext, fontWeight: '500' }}>
            {`${mealMacros.calories} kcal  P: ${mealMacros.protein}g  C: ${mealMacros.carbs}g  F: ${mealMacros.fat}g`}
          </Text>
      </View>

      <View style={{ height: 3, backgroundColor: theme.underlineColor, borderRadius: 1.5, marginBottom: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 1, elevation: 2 }} />

      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 12 }}>
          <TouchableOpacity 
            onPress={onViewLog}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 10 }}
          >
              <Ionicons name="list-outline" size={18} color={theme.subtext} style={{ marginRight: 6 }} />
              <Text style={{ color: theme.subtext, fontSize: 14, fontWeight: '600' }}>View Log</Text>
          </TouchableOpacity>

          <View style={{ width: 1, height: 16, backgroundColor: theme.border, marginHorizontal: 10 }} />

          <TouchableOpacity 
            onPress={onAddFood}
            style={{ padding: 10 }}
          >
            <Animated.View style={{ flexDirection: 'row', alignItems: 'center', transform: [{ scale: pulseAnim }] }}>
              <Ionicons name="add-circle-outline" size={18} color={theme.primary} style={{ marginRight: 6 }} />
              <Text style={{ color: theme.primary, fontSize: 14, fontWeight: '600' }}>Add Food</Text>
            </Animated.View>
          </TouchableOpacity>
      </View>
      </LinearGradient>
    </Animated.View>
  );
};

export default function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [showUserTypeSelection, setShowUserTypeSelection] = useState(false);
  const [showPersonalOptions, setShowPersonalOptions] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [quote, setQuote] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState('');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [foodLogs, setFoodLogs] = useState([]);
  const [viewLogModalVisible, setViewLogModalVisible] = useState(false);
  const [viewLogMeal, setViewLogMeal] = useState('');
  
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [customFoodName, setCustomFoodName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [savedFoods, setSavedFoods] = useState([]);

  const [gender, setGender] = useState('');
  const [showGenderOptions, setShowGenderOptions] = useState(false);
  const [dob, setDob] = useState(null);
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [height, setHeight] = useState('');
  const [showHeightPicker, setShowHeightPicker] = useState(false);
  const [activePicker, setActivePicker] = useState(null); // 'steps', 'currentWeight', 'goalWeight', 'intakeCalories', 'activeCalories', 'water', 'sleep'
  const [currentWeight, setCurrentWeight] = useState('');
  const [goalWeight, setGoalWeight] = useState('');
  const [sleepTarget, setSleepTarget] = useState('');
  const [consumeCalories, setConsumeCalories] = useState('');
  const [activeCalories, setActiveCalories] = useState('');
  const [waterGoal, setWaterGoal] = useState('');
  const [stepGoal, setStepGoal] = useState('');
  const [activeTimeGoal, setActiveTimeGoal] = useState('');
  const [proteinGoal, setProteinGoal] = useState('');
  const [carbsGoal, setCarbsGoal] = useState('');
  const [fatGoal, setFatGoal] = useState('');
  const [showMacroModal, setShowMacroModal] = useState(false);
  const [tempCalories, setTempCalories] = useState('');
  const [tempProteinPct, setTempProteinPct] = useState('30');
  const [tempCarbsPct, setTempCarbsPct] = useState('40');
  const [tempFatPct, setTempFatPct] = useState('30');
  
  const [waterLogs, setWaterLogs] = useState([]);
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [tempWater, setTempWater] = useState('');
  const [weightLogs, setWeightLogs] = useState([]);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [tempWeight, setTempWeight] = useState('');
  const [sleepLogs, setSleepLogs] = useState([]);
  const [showSleepModal, setShowSleepModal] = useState(false);
  const [tempSleep, setTempSleep] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_LIST[0]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [themeMode, setThemeMode] = useState('system');
  const [customAccentColor, setCustomAccentColor] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [calendarView, setCalendarView] = useState('day');
  const [pickerDate, setPickerDate] = useState(new Date());
  const [trendsDate, setTrendsDate] = useState(getEndOfWeek(new Date()));
  
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportStep, setExportStep] = useState('type'); // 'type', 'period', 'format'
  const [exportType, setExportType] = useState('weekly');
  const [exportDate, setExportDate] = useState(new Date());
  const [exportLoading, setExportLoading] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const [dailySteps, setDailySteps] = useState(0);
  const [dailyActiveCalories, setDailyActiveCalories] = useState(0);
  const [dailyActiveTime, setDailyActiveTime] = useState(0);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [personalInfoExpanded, setPersonalInfoExpanded] = useState(true);
  const [goalsExpanded, setGoalsExpanded] = useState(true);
  const [appSettingsExpanded, setAppSettingsExpanded] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [useMetric, setUseMetric] = useState(true);

  const systemColorScheme = useColorScheme();
  const effectiveThemeMode = themeMode === 'system' ? (systemColorScheme || 'light') : themeMode;
  const baseTheme = themes[effectiveThemeMode];
  const theme = useMemo(() => ({
    ...baseTheme,
    primary: customAccentColor || baseTheme.primary,
  }), [baseTheme, customAccentColor]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black,
    DancingScript_400Regular,
    DancingScript_700Bold,
  });

  const fetchHealthData = useCallback(async () => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (Platform.OS === 'ios') {
      const permissions = {
        permissions: {
          read: [
            AppleHealthKit.Constants.Permissions.Steps,
            AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
          ],
        },
      };

      AppleHealthKit.initHealthKit(permissions, (error) => {
        if (!error) {
          const options = { startDate: startOfDay.toISOString() };
          
          AppleHealthKit.getStepCount(options, (err, results) => {
            if (!err && results) {
              setDailySteps(results.value);
              // Update estimates based on real steps
              setDailyActiveCalories(Math.round(results.value * 0.045));
              setDailyActiveTime(Math.round(results.value / 110));
            }
          });
        }
      });
    }

    // 1. Try Expo Pedometer (Works in Expo Go)
    try {
      const isAvailable = await Pedometer.isAvailableAsync();
      if (isAvailable) {
        const end = new Date();
        const stepResult = await Pedometer.getStepCountAsync(startOfDay, end);
        if (stepResult) {
          setDailySteps(stepResult.steps);
          // Estimate Active Calories & Time based on steps (Expo Go fallback)
          setDailyActiveCalories(Math.round(stepResult.steps * 0.045)); // Approx 0.045 kcal per step
          setDailyActiveTime(Math.round(stepResult.steps / 110));       // Approx 110 steps per min
        }
      }
    } catch (e) {
      // Pedometer might fail if permissions not granted yet
    }
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchHealthData();
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  }, [fetchHealthData]);

  useEffect(() => {
    // Request Pedometer permissions
    Pedometer.requestPermissionsAsync().then(response => {
      if (response.granted) {
        fetchHealthData();
      }
    }).catch(e => console.log('Pedometer permission error', e));
  }, [fetchHealthData]);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('userProfile');
        const loggedIn = await AsyncStorage.getItem('isLoggedIn');
        
        if (savedUser) {
          const user = JSON.parse(savedUser);
          setFirstName(user.firstName || '');
          setLastName(user.lastName || '');
          setEmail(user.email || '');
          setPhoneNumber(user.phoneNumber || '');
          setPassword(user.password || '');
          if (user.gender) setGender(user.gender);
          if (user.dob) setDob(new Date(user.dob));
          if (user.height) setHeight(user.height);
          if (user.currentWeight) setCurrentWeight(user.currentWeight);
          if (user.proteinGoal) setProteinGoal(user.proteinGoal);
          if (user.carbsGoal) setCarbsGoal(user.carbsGoal);
          if (user.fatGoal) setFatGoal(user.fatGoal);
          if (user.consumeCalories) setConsumeCalories(user.consumeCalories);
          if (user.stepGoal) setStepGoal(user.stepGoal);
          if (user.goalWeight) setGoalWeight(user.goalWeight);
          if (user.activeCalories) setActiveCalories(user.activeCalories);
          if (user.activeTimeGoal) setActiveTimeGoal(user.activeTimeGoal);
          if (user.waterGoal) setWaterGoal(user.waterGoal);
          if (user.sleepTarget) setSleepTarget(user.sleepTarget);
          if (user.useMetric !== undefined) setUseMetric(user.useMetric);

          const fLogs = await AsyncStorage.getItem('foodLogs');
          if (fLogs) setFoodLogs(JSON.parse(fLogs));

          const wLogs = await AsyncStorage.getItem('waterLogs');
          if (wLogs) setWaterLogs(JSON.parse(wLogs));

          const weLogs = await AsyncStorage.getItem('weightLogs');
          if (weLogs) setWeightLogs(JSON.parse(weLogs));

          const sLogs = await AsyncStorage.getItem('sleepLogs');
          if (sLogs) setSleepLogs(JSON.parse(sLogs));
          
          if (loggedIn === 'true') {
            setShowDashboard(true);
          }
        }
      } catch (error) {
        console.log('Error loading user data:', error);
      }
    };
    loadUserData();
  }, []);

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();
    return () => pulseAnimation.stop();
  }, []);

  useEffect(() => {
    if (showDashboard && activeTab === 'Home') {
      progressAnim.setValue(0);
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }
  }, [showDashboard, activeTab]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        const now = new Date();
        // If the selected date is not today (e.g. it was today but midnight passed), reset to today
        if (selectedDate.toDateString() !== now.toDateString() && formatDate(selectedDate) === 'Yesterday') {
           setSelectedDate(now);
        }
        // Also ensure trends date is correct if week changed
        if (activeTab === 'Trends') {
           setTrendsDate(getEndOfWeek(now));
        }

        // Refresh HealthKit data when app comes to foreground
        fetchHealthData();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [selectedDate, activeTab, fetchHealthData]);

  useEffect(() => {
    const quotes = [
      "No pain, no gain.",
      "Just do it.",
      "Sweat is fat crying.",
      "Stay hard.",
      "Keep moving forward.",
      "You vs You.",
      "Focus on the goal.",
      "Discipline equals freedom."
    ];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  useEffect(() => {
    // Auto-detect country code based on device locale
    const locales = Localization.getLocales();
    const region = locales[0]?.regionCode;
    if (region) {
      const country = COUNTRY_LIST.find(c => c.code === region);
      if (country) setSelectedCountry(country);
    }
  }, []);

  const toggleUnits = (value) => {
    const newIsMetric = value;
    setUseMetric(newIsMetric);

    const convertWeight = (w, toMetric) => toMetric ? Math.round(w / 2.20462) : Math.round(w * 2.20462);
    const convertHeight = (h, toMetric) => toMetric ? Math.round(h * 2.54) : Math.round(h / 2.54);
    const convertWater = (w, toMetric) => toMetric ? (w / 33.814).toFixed(1) : Math.round(w * 33.814).toString();

    if (currentWeight) setCurrentWeight(convertWeight(parseFloat(currentWeight), newIsMetric).toString());
    if (goalWeight) setGoalWeight(convertWeight(parseFloat(goalWeight), newIsMetric).toString());
    if (height) setHeight(convertHeight(parseFloat(height), newIsMetric).toString());
    if (waterGoal) setWaterGoal(convertWater(parseFloat(waterGoal), newIsMetric));

    if (weightLogs.length > 0) {
      const updatedLogs = weightLogs.map(log => ({
        ...log,
        weight: convertWeight(log.weight, newIsMetric)
      }));
      setWeightLogs(updatedLogs);
      AsyncStorage.setItem('weightLogs', JSON.stringify(updatedLogs));
    }

    if (waterLogs.length > 0) {
      const updatedWaterLogs = waterLogs.map(log => ({
        ...log,
        amount: parseFloat(convertWater(log.amount, newIsMetric))
      }));
      setWaterLogs(updatedWaterLogs);
      AsyncStorage.setItem('waterLogs', JSON.stringify(updatedWaterLogs));
    }
  };

  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const changeWeek = (weeks) => {
    const newDate = new Date(trendsDate);
    newDate.setDate(newDate.getDate() + (weeks * 7));
    setTrendsDate(newDate);
  };

  const formatWeekRange = (endDate) => {
    const start = new Date(endDate);
    start.setDate(endDate.getDate() - 6);
    
    if (start.getMonth() === endDate.getMonth()) {
        return `${start.toLocaleDateString('en-US', { month: 'short' })} ${start.getDate()} - ${endDate.getDate()}`;
    }
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  const formatDate = (date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const getExportPeriodString = () => {
    if (exportType === 'weekly') {
      const end = new Date(exportDate);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
    } else if (exportType === 'monthly') {
      return exportDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } else {
      return exportDate.getFullYear().toString();
    }
  };

  const handleExportAction = async (format) => {
    setExportLoading(format);
    const periodStr = getExportPeriodString();
    const safeName = (firstName || 'User').replace(/[^a-zA-Z0-9]/g, '');
    const fileName = `MFC_Export_${safeName}_${periodStr.replace(/[^a-zA-Z0-9]/g, '_')}`;
    
    // 1. Prepare Data Range
    let startDate = new Date(exportDate);
    let endDate = new Date(exportDate);
    
    if (exportType === 'weekly') {
      endDate = new Date(exportDate);
      startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - 6);
    } else if (exportType === 'monthly') {
      startDate = new Date(exportDate.getFullYear(), exportDate.getMonth(), 1);
      endDate = new Date(exportDate.getFullYear(), exportDate.getMonth() + 1, 0);
    } else {
      startDate = new Date(exportDate.getFullYear(), 0, 1);
      endDate = new Date(exportDate.getFullYear(), 11, 31);
    }

    // 2. Aggregate Data
    const reportData = [];
    let currentDate = new Date(startDate);
    const toDateKey = (d) => d.toDateString();

    // Pre-sort logs for efficiency
    const sortedWeightLogs = [...weightLogs].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let lastKnownWeight = sortedWeightLogs.length > 0 && new Date(sortedWeightLogs[0].date) < startDate 
        ? sortedWeightLogs.filter(l => new Date(l.date) < startDate).pop()?.weight 
        : parseFloat(currentWeight) || 0;

    while (currentDate <= endDate) {
      const dateKey = toDateKey(currentDate);
      
      // Food
      const dayFood = foodLogs.filter(l => l.date === dateKey);
      const cals = dayFood.reduce((s, l) => s + (l.calories || 0), 0);
      const prot = dayFood.reduce((s, l) => s + (l.protein || 0), 0);
      const carb = dayFood.reduce((s, l) => s + (l.carbs || 0), 0);
      const fat = dayFood.reduce((s, l) => s + (l.fat || 0), 0);

      // Water
      const dayWater = waterLogs.filter(l => l.date === dateKey);
      const water = dayWater.reduce((s, l) => s + (l.amount || 0), 0);

      // Sleep
      const daySleep = sleepLogs.filter(l => l.date === dateKey);
      const sleep = daySleep.reduce((s, l) => s + (l.hours || 0), 0);

      // Weight
      const dayWeightLog = weightLogs.find(l => l.date === dateKey);
      if (dayWeightLog) lastKnownWeight = dayWeightLog.weight;

      // Steps (Simulated for history as per app limitations, real for today)
      const steps = dateKey === toDateKey(new Date()) ? dailySteps : Math.floor(Math.random() * 5000 + 3000);

      reportData.push({
        date: dateKey,
        shortDate: currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calories: cals,
        protein: prot,
        carbs: carb,
        fat: fat,
        water: water.toFixed(1),
        sleep: sleep,
        weight: lastKnownWeight,
        steps: steps
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    // 3. Calculate Summaries
    const totalDays = reportData.length || 1;
    const avgCals = Math.round(reportData.reduce((s, d) => s + d.calories, 0) / totalDays);
    const avgSteps = Math.round(reportData.reduce((s, d) => s + d.steps, 0) / totalDays);
    const avgSleep = (reportData.reduce((s, d) => s + d.sleep, 0) / totalDays).toFixed(1);
    const startWeight = reportData[0]?.weight || 0;
    const endWeight = reportData[reportData.length - 1]?.weight || 0;
    const weightChange = (endWeight - startWeight).toFixed(1);

    // BMI Calculation
    const heightM = useMetric ? (parseInt(height) || 170) / 100 : (parseInt(height) || 67) * 0.0254;
    const currentWeightKg = useMetric ? (parseFloat(currentWeight) || 70) : (parseFloat(currentWeight) || 154) * 0.453592;
    const bmi = (currentWeightKg / (heightM * heightM)).toFixed(1);

    try {
      if (format === 'csv') {
        let csvContent = `Date,Calories,Protein (g),Carbs (g),Fat (g),Water (${useMetric?'L':'oz'}),Sleep (hrs),Weight (${useMetric?'kg':'lbs'}),Steps\n`;
        reportData.forEach(row => {
          csvContent += `${row.date},${row.calories},${row.protein},${row.carbs},${row.fat},${row.water},${row.sleep},${row.weight},${row.steps}\n`;
        });
        
        const path = `${FileSystem.documentDirectory}${fileName}.csv`;
        await FileSystem.writeAsStringAsync(path, csvContent);
        await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Export Data' });
      } else {
        // PDF Generation
        const generateChartSvg = (dataKey, color) => {
            const width = 500;
            const height = 120;
            const values = reportData.map(d => d[dataKey]);
            const max = Math.max(...values, 1);
            
            const bars = values.map((val, i) => {
                const barH = (val / max) * (height - 20);
                const barW = (width / values.length) * 0.6;
                const x = (width / values.length) * i + (width / values.length - barW) / 2;
                const y = height - barH;
                return `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" fill="${color}" rx="2" />`;
            }).join('');
            
            return `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">${bars}<line x1="0" y1="${height}" x2="${width}" y2="${height}" stroke="#ddd" stroke-width="1" /></svg>`;
        };

        const html = `
          <html>
            <head>
              <style>
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; padding: 40px; max-width: 800px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid ${theme.primary}; padding-bottom: 20px; }
                .logo { font-size: 40px; margin-bottom: 10px; }
                .title { font-size: 28px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; margin: 0; }
                .subtitle { font-size: 14px; color: #666; margin-top: 5px; }
                .section { margin-bottom: 30px; page-break-inside: avoid; }
                .section-title { font-size: 18px; font-weight: bold; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 15px; color: ${theme.primary}; }
                .grid { display: flex; flex-wrap: wrap; gap: 20px; }
                .card { flex: 1; min-width: 120px; background: #f9f9f9; padding: 15px; border-radius: 8px; text-align: center; }
                .card-value { font-size: 24px; font-weight: bold; color: #333; }
                .card-label { font-size: 12px; color: #666; text-transform: uppercase; margin-top: 5px; }
                table { width: 100%; border-collapse: collapse; font-size: 12px; }
                th { text-align: left; padding: 8px; background: #f0f0f0; border-bottom: 2px solid #ddd; }
                td { padding: 8px; border-bottom: 1px solid #eee; }
                tr:nth-child(even) { background-color: #fcfcfc; }
                .chart-container { margin-bottom: 20px; }
                .chart-title { font-size: 14px; font-weight: bold; margin-bottom: 5px; }
                .footer { margin-top: 50px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
              </style>
            </head>
            <body>
              <div class="header">
                <div class="logo">⚡</div>
                <h1 class="title">My Fitness Companion</h1>
                <div class="subtitle">Personal Health Report • ${periodStr}</div>
              </div>

              <div class="section">
                <div class="section-title">User Profile</div>
                <div class="grid">
                    <div class="card"><div class="card-value">${firstName} ${lastName}</div><div class="card-label">Name</div></div>
                    <div class="card"><div class="card-value">${currentWeight} <span style="font-size:14px">${useMetric?'kg':'lbs'}</span></div><div class="card-label">Weight</div></div>
                    <div class="card"><div class="card-value">${height} <span style="font-size:14px">${useMetric?'cm':'in'}</span></div><div class="card-label">Height</div></div>
                    <div class="card"><div class="card-value">${bmi}</div><div class="card-label">BMI</div></div>
                </div>
              </div>

              <div class="section">
                <div class="section-title">Period Summary</div>
                <div class="grid">
                    <div class="card"><div class="card-value">${avgCals}</div><div class="card-label">Avg Calories</div></div>
                    <div class="card"><div class="card-value">${avgSteps}</div><div class="card-label">Avg Steps</div></div>
                    <div class="card"><div class="card-value">${avgSleep}h</div><div class="card-label">Avg Sleep</div></div>
                    <div class="card"><div class="card-value">${weightChange > 0 ? '+' : ''}${weightChange}</div><div class="card-label">Weight Change</div></div>
                </div>
              </div>

              <div class="section">
                <div class="section-title">Activity & Health Trends</div>
                <div class="chart-container"><div class="chart-title">Calories Consumed</div>${generateChartSvg('calories', '#FF3B30')}</div>
                <div class="chart-container"><div class="chart-title">Steps</div>${generateChartSvg('steps', '#AF52DE')}</div>
                <div class="chart-container"><div class="chart-title">Sleep Duration</div>${generateChartSvg('sleep', '#5AC8FA')}</div>
              </div>

              <div class="section">
                <div class="section-title">Daily Breakdown</div>
                <table>
                    <thead><tr><th>Date</th><th>Calories</th><th>Macros (P/C/F)</th><th>Steps</th><th>Sleep</th><th>Water</th><th>Weight</th></tr></thead>
                    <tbody>
                        ${reportData.map(row => `<tr><td>${row.shortDate}</td><td>${row.calories}</td><td>${row.protein}/${row.carbs}/${row.fat}</td><td>${row.steps}</td><td>${row.sleep}h</td><td>${row.water}${useMetric?'L':'oz'}</td><td>${row.weight}</td></tr>`).join('')}
                    </tbody>
                </table>
              </div>

              <div class="footer">Generated by My Fitness Companion on ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</div>
            </body>
          </html>
        `;
        
        const { uri } = await Print.printToFileAsync({ html });
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      }
      setShowExportModal(false);
    } catch (error) {
      console.error(error);
      Alert.alert('Export Error', 'Could not generate export file.');
    } finally {
      setExportLoading(null);
    }
  };

  const handleBack = () => {
    if (isEditingProfile) {
      setIsEditingProfile(false);
      setShowOnboarding(false);
      setShowDashboard(true);
      return;
    }
    else if (showOnboarding) {
      setShowOnboarding(false);
    } else if (showPersonalOptions) {
      setShowPersonalOptions(false);
    } else if (showUserTypeSelection) {
      setShowUserTypeSelection(false);
    } else if (!isLogin) {
      setIsLogin(true);
    }
  };

  const handlePhoneChange = (text) => {
    const mask = selectedCountry.mask;
    let cleaned = text.replace(/\D/g, '');
    
    // Limit length to number of digits in mask
    const maxDigits = (mask.match(/9/g) || []).length;
    if (cleaned.length > maxDigits) cleaned = cleaned.slice(0, maxDigits);

    let formatted = '';
    let digitIndex = 0;
    
    for (let i = 0; i < mask.length; i++) {
      if (digitIndex >= cleaned.length) break;
      
      if (mask[i] === '9') {
        formatted += cleaned[digitIndex];
        digitIndex++;
      } else {
        formatted += mask[i];
      }
    }
    setPhoneNumber(formatted);
  };

  const isValidPhoneNumber = () => {
    const cleaned = phoneNumber.replace(/\D/g, '');
    const expectedLength = (selectedCountry.mask.match(/9/g) || []).length;
    return cleaned.length === expectedLength;
  };

  const openFoodModal = (meal) => {
    setSelectedMeal(meal);
    setFoodName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setSearchResults([]);
    setIsAddingCustom(false);
    setModalVisible(true);
  };

  const saveFoodLog = () => {
    if (!foodName) {
      Alert.alert('Error', 'Please enter food name');
      return;
    }
    if (!calories) {
      Alert.alert('Error', 'Please select a food from the search results.');
      return;
    }
    const newLog = {
      id: Date.now().toString(),
      date: selectedDate.toDateString(),
      meal: selectedMeal,
      name: foodName,
      calories: parseInt(calories) || 0,
      protein: parseInt(protein) || 0,
      carbs: parseInt(carbs) || 0,
      fat: parseInt(fat) || 0,
    };
    const updatedLogs = [...foodLogs, newLog];
    setFoodLogs(updatedLogs);
    AsyncStorage.setItem('foodLogs', JSON.stringify(updatedLogs));
    setModalVisible(false);
  };

  const deleteFoodLog = async (logId) => {
    const updatedLogs = foodLogs.filter(log => log.id !== logId);
    setFoodLogs(updatedLogs);
    await AsyncStorage.setItem('foodLogs', JSON.stringify(updatedLogs));
  };

  const deleteWaterLog = async (logId) => {
    const updatedLogs = waterLogs.filter(log => log.id !== logId);
    setWaterLogs(updatedLogs);
    await AsyncStorage.setItem('waterLogs', JSON.stringify(updatedLogs));
  };

  const deleteWeightLog = async (logId) => {
    const updatedLogs = weightLogs.filter(log => log.id !== logId);
    setWeightLogs(updatedLogs);
    await AsyncStorage.setItem('weightLogs', JSON.stringify(updatedLogs));
    
    if (updatedLogs.length > 0) {
        const sorted = [...updatedLogs].sort((a, b) => new Date(b.date) - new Date(a.date));
        setCurrentWeight(sorted[0].weight.toString());
        try {
            const savedUser = await AsyncStorage.getItem('userProfile');
            const user = savedUser ? JSON.parse(savedUser) : {};
            user.currentWeight = sorted[0].weight.toString();
            await AsyncStorage.setItem('userProfile', JSON.stringify(user));
        } catch (e) {}
    }
  };

  const confirmDeleteWeightLog = (logId) => {
    Alert.alert(
      "Delete Weight Record",
      "Are you sure you want to delete this record?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteWeightLog(logId) }
      ]
    );
  };

  const deleteSleepLog = async (logId) => {
    const updatedLogs = sleepLogs.filter(log => log.id !== logId);
    setSleepLogs(updatedLogs);
    await AsyncStorage.setItem('sleepLogs', JSON.stringify(updatedLogs));
  };

  const saveCustomFood = () => {
    if (!customFoodName || !customCalories) {
      Alert.alert('Error', 'Please enter at least name and calories');
      return;
    }
    const newFood = {
      id: Date.now().toString(),
      name: customFoodName,
      calories: parseInt(customCalories) || 0,
      protein: parseInt(customProtein) || 0,
      carbs: parseInt(customCarbs) || 0,
      fat: parseInt(customFat) || 0,
    };
    
    setSavedFoods([...savedFoods, newFood]);
    // Auto-select this food for logging
    setFoodName(customFoodName);
    setCalories(customCalories);
    setProtein(customProtein);
    setCarbs(customCarbs);
    setFat(customFat);
    setIsAddingCustom(false);
  };

  const getMealLogs = (mealName) => {
    return foodLogs.filter(log => 
      log.date === selectedDate.toDateString() && log.meal === mealName
    );
  };

  const getMealCalories = (mealName) => {
    return getMealLogs(mealName).reduce((sum, item) => sum + item.calories, 0);
  };

  const getMealMacros = (mealName) => {
    const logs = getMealLogs(mealName);
    return logs.reduce((acc, log) => {
      acc.calories += log.calories || 0;
      acc.protein += log.protein || 0;
      acc.carbs += log.carbs || 0;
      acc.fat += log.fat || 0;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const getDayTotals = () => {
    return foodLogs
      .filter(log => log.date === selectedDate.toDateString())
      .reduce((acc, log) => {
        acc.calories += log.calories || 0;
        acc.protein += log.protein || 0;
        acc.carbs += log.carbs || 0;
        acc.fat += log.fat || 0;
        return acc;
      }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const searchFood = async (query) => {
    if (!query) return;
    setIsSearching(true);
    try {
      // 1. Search Local Common Foods
      const localResults = COMMON_FOODS.filter(item => 
        item.product_name.toLowerCase().includes(query.toLowerCase())
      );

      // 2. OpenFoodFacts API Search
      // 2. USDA API Search
      let usdaProducts = [];
      try {
        const usdaResponse = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&query=${query}&pageSize=5&dataType=Foundation,SR Legacy`);
        const usdaData = await usdaResponse.json();
        if (usdaData.foods) {
          usdaProducts = usdaData.foods.map(food => {
            const getNutrient = (id) => food.foodNutrients.find(n => n.nutrientId === id)?.value || 0;
            return {
              product_name: food.description,
              nutriments: {
                'energy-kcal_100g': getNutrient(1008),
                'proteins_100g': getNutrient(1003),
                'carbohydrates_100g': getNutrient(1005),
                'fat_100g': getNutrient(1004)
              }
            };
          });
        }
      } catch (err) {
        console.log('USDA API Error:', err);
      }

      // 3. OpenFoodFacts API Search
      const response = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&search_simple=1&action=process&json=1&page_size=25`);
      const data = await response.json();
      
      let apiProducts = [];
      if (data.products) {
        apiProducts = data.products.sort((a, b) => {
          const getScore = (p) => {
            const n = p.nutriments || {};
            let score = 0;
            if (n['energy-kcal_100g'] !== undefined || n['energy-kcal'] !== undefined) score++;
            if (n['proteins_100g'] !== undefined || n['proteins'] !== undefined) score++;
            if (n['carbohydrates_100g'] !== undefined || n['carbohydrates'] !== undefined) score++;
            if (n['fat_100g'] !== undefined || n['fat'] !== undefined) score++;
            return score;
          };
          return getScore(b) - getScore(a);
        });
      }

      // Combine: Local first, then API
      setSearchResults([...localResults, ...apiProducts]);
      // Combine: Local -> USDA -> OpenFoodFacts
      setSearchResults([...localResults, ...usdaProducts, ...apiProducts]);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch food data");
    } finally {
      setIsSearching(false);
    }
  };

  const selectFood = (item) => {
    setFoodName(item.product_name || 'Unknown Food');
    
    // Extract nutriments (OpenFoodFacts usually returns per 100g)
    const nutriments = item.nutriments || {};
    const cals = nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || 0;
    const p = nutriments['proteins_100g'] || nutriments['proteins'] || 0;
    const c = nutriments['carbohydrates_100g'] || nutriments['carbohydrates'] || 0;
    const f = nutriments['fat_100g'] || nutriments['fat'] || 0;

    setCalories(Math.round(cals).toString());
    setProtein(Math.round(p).toString());
    setCarbs(Math.round(c).toString());
    setFat(Math.round(f).toString());
    
    setSearchResults([]);
  };

  const openMacroModal = () => {
    const cals = parseInt(consumeCalories) || 2000;
    setTempCalories(cals.toString());
    
    if (proteinGoal && consumeCalories) {
      const p = Math.round((parseInt(proteinGoal) * 4 / cals) * 100);
      const c = Math.round((parseInt(carbsGoal) * 4 / cals) * 100);
      const f = Math.round((parseInt(fatGoal) * 9 / cals) * 100);
      setTempProteinPct(p.toString());
      setTempCarbsPct(c.toString());
      setTempFatPct(f.toString());
    } else {
      setTempProteinPct('30');
      setTempCarbsPct('40');
      setTempFatPct('30');
    }
    setShowMacroModal(true);
  };

  const saveMacroSettings = async () => {
    const p = parseInt(tempProteinPct) || 0;
    const c = parseInt(tempCarbsPct) || 0;
    const f = parseInt(tempFatPct) || 0;
    
    if (p + c + f !== 100) {
      Alert.alert('Invalid Split', `Percentages must add up to 100%. Current total: ${p + c + f}%`);
      return;
    }
    
    const cals = parseInt(tempCalories) || 2000;
    setConsumeCalories(cals.toString());
    
    const newPGoal = Math.round((cals * (p / 100)) / 4).toString();
    const newCGoal = Math.round((cals * (c / 100)) / 4).toString();
    const newFGoal = Math.round((cals * (f / 100)) / 9).toString();

    setProteinGoal(newPGoal);
    setCarbsGoal(newCGoal);
    setFatGoal(newFGoal);

    try {
      const savedUser = await AsyncStorage.getItem('userProfile');
      const user = savedUser ? JSON.parse(savedUser) : {};
      user.consumeCalories = cals.toString();
      user.proteinGoal = newPGoal;
      user.carbsGoal = newCGoal;
      user.fatGoal = newFGoal;
      await AsyncStorage.setItem('userProfile', JSON.stringify(user));
    } catch (e) { console.log('Error saving macro goals:', e); }
    
    setShowMacroModal(false);
  };

  const saveWaterLog = async () => {
    if (!tempWater) return;
    const newLog = {
      id: Date.now().toString(),
      date: new Date().toDateString(),
      amount: parseFloat(tempWater) || 0,
    };
    const updatedLogs = [...waterLogs, newLog];
    setWaterLogs(updatedLogs);
    await AsyncStorage.setItem('waterLogs', JSON.stringify(updatedLogs));
    setTempWater('');
    setShowWaterModal(false);
  };

  const saveWeightLog = async () => {
    if (!tempWeight) return;
    const weightVal = parseFloat(tempWeight) || 0;
    const newLog = {
      id: Date.now().toString(),
      date: selectedDate.toDateString(),
      weight: weightVal,
    };
    const updatedLogs = [...weightLogs, newLog];
    setWeightLogs(updatedLogs);
    await AsyncStorage.setItem('weightLogs', JSON.stringify(updatedLogs));
    
    setCurrentWeight(weightVal.toString());
    // Also update current weight in profile
    try {
      const savedUser = await AsyncStorage.getItem('userProfile');
      const user = savedUser ? JSON.parse(savedUser) : {};
      user.currentWeight = weightVal.toString();
      await AsyncStorage.setItem('userProfile', JSON.stringify(user));
    } catch (e) {}

    setTempWeight('');
    setShowWeightModal(false);
  };

  const saveSleepLog = async () => {
    if (!tempSleep) return;
    const newLog = {
      id: Date.now().toString(),
      date: selectedDate.toDateString(),
      hours: parseFloat(tempSleep) || 0,
    };
    const updatedLogs = [...sleepLogs, newLog];
    setSleepLogs(updatedLogs);
    await AsyncStorage.setItem('sleepLogs', JSON.stringify(updatedLogs));
    setTempSleep('');
    setShowSleepModal(false);
  };

  const handleGoalChange = async (val) => {
    let key = '';
    if (activePicker === 'steps') { setStepGoal(val); key = 'stepGoal'; }
    else if (activePicker === 'currentWeight') { setCurrentWeight(val); key = 'currentWeight'; }
    else if (activePicker === 'goalWeight') { setGoalWeight(val); key = 'goalWeight'; }
    else if (activePicker === 'activeCalories') { setActiveCalories(val); key = 'activeCalories'; }
    else if (activePicker === 'activeTime') { setActiveTimeGoal(val); key = 'activeTimeGoal'; }
    else if (activePicker === 'water') { setWaterGoal(val); key = 'waterGoal'; }
    else if (activePicker === 'sleep') { setSleepTarget(val); key = 'sleepTarget'; }
    
    if (key) {
      try {
        const savedUser = await AsyncStorage.getItem('userProfile');
        const user = savedUser ? JSON.parse(savedUser) : {};
        user[key] = val;
        await AsyncStorage.setItem('userProfile', JSON.stringify(user));
      } catch (e) { console.log('Error saving goal:', e); }
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  if (showDashboard) {
    const dayTotals = getDayTotals();
    const calGoal = parseInt(consumeCalories) || 2000;
    const pGoal = parseInt(proteinGoal) || Math.round((calGoal * 0.3) / 4);
    const cGoal = parseInt(carbsGoal) || Math.round((calGoal * 0.4) / 4);
    const fGoal = parseInt(fatGoal) || Math.round((calGoal * 0.3) / 9);
    
    const waterTotal = waterLogs
      .filter(log => log.date === selectedDate.toDateString())
      .reduce((sum, log) => sum + log.amount, 0);
      
    const sleepTotal = sleepLogs
      .filter(log => log.date === selectedDate.toDateString())
      .reduce((sum, log) => sum + log.hours, 0);
    
    const calculateBMR = () => {
      const w = parseInt(currentWeight) || 70;
      const h = parseInt(height) || 170;
      const a = dob ? new Date().getFullYear() - dob.getFullYear() : 25;
      const s = gender === 'Female' ? -161 : 5;
      return Math.round(10 * w + 6.25 * h - 5 * a + s);
    };

    // Calculate Progress for Activity Card
    const currentSteps = dailySteps;
    const currentActiveCals = dailyActiveCalories;
    const currentActiveTime = dailyActiveTime;
    
    const stepProgressPct = Math.min((currentSteps / (parseInt(stepGoal) || 10000)) * 100, 100);
    const activeCalProgressPct = Math.min((currentActiveCals / (parseInt(activeCalories) || 500)) * 100, 100);
    const activeTimeProgressPct = Math.min((currentActiveTime / (parseInt(activeTimeGoal) || 60)) * 100, 100);

    // Calculate Weight Progress
    const sortedWeightLogs = [...weightLogs].sort((a, b) => new Date(a.date) - new Date(b.date));
    const startWeight = sortedWeightLogs.length > 0 ? sortedWeightLogs[0].weight : (parseFloat(currentWeight) || 0);
    const currW = parseFloat(currentWeight) || 0;
    const goalW = parseFloat(goalWeight) || 0;
    let weightProgressPct = 0;
    if (startWeight !== goalW) {
        // Calculate percentage of journey completed
        weightProgressPct = goalW < startWeight ? (startWeight - currW) / (startWeight - goalW) : (currW - startWeight) / (goalW - startWeight);
        weightProgressPct = Math.max(0, Math.min(weightProgressPct * 100, 100));
    }

    const weightDiff = Math.abs(currW - goalW).toFixed(1);
    let weightMsg = "Set your current and goal weight to see progress";
    if (currentWeight && goalWeight) {
      weightMsg = Math.abs(currW - goalW) < 0.1 
        ? "You have made it, congratulations!" 
        : `You are only ${weightDiff} ${useMetric ? 'kg' : 'lbs'} away!`;
    }

    // Weight Trend Logic
    const sortedLogsDesc = [...weightLogs].sort((a, b) => new Date(b.date) - new Date(a.date));
    const previousWeight = sortedLogsDesc.length > 1 ? sortedLogsDesc[1].weight : parseFloat(startWeight);
    const weightTrend = currW - previousWeight;
    const trendColor = weightTrend > 0 ? theme.accent : (weightTrend < 0 ? theme.secondary : theme.subtext);
    const trendIcon = weightTrend > 0 ? "arrow-up" : "arrow-down";

    const getTrendData = (logs, key, isSnapshot = false) => {
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(trendsDate);
        d.setDate(d.getDate() - (6 - i));
        const dateStr = d.toDateString();

        if (isSnapshot) {
          // For weight: find the last log on or before this date
          const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
          const log = sortedLogs.find(l => new Date(l.date) <= d);
          return log ? log[key] : (parseFloat(currentWeight) || 0);
        } else {
          // For sums (calories, water, etc)
          return logs
            .filter(l => l.date === dateStr)
            .reduce((sum, l) => sum + (l[key] || 0), 0);
        }
      });
    };

    return (
      <SafeAreaProvider>
      <LinearGradient colors={theme.bgGradient} style={styles.container}>
        <StatusBar barStyle={effectiveThemeMode === 'dark' ? "light-content" : "dark-content"} backgroundColor="transparent" translucent={true} />
        <SafeAreaView edges={['top']} style={{ flex: 0 }} />
        <View style={styles.dashboardContainer}>
          {/* DASHBOARD HEADER */}
          <View style={[
            styles.header, 
            (activeTab === 'Log' || activeTab === 'Trends') && styles.logHeader,
            (activeTab === 'Log' || activeTab === 'Trends') && { flexDirection: 'column', height: 'auto', paddingBottom: 15, paddingTop: 0 }
          ]}>
            {activeTab === 'Log' ? (
              <>
                {/* TOP ROW: Title - Date - Water */}
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: 5, position: 'relative' }}>
                  <Text style={[styles.logCardTitle, { fontSize: 24, position: 'absolute', left: 0 }]}>Food</Text>
                  
                  <View style={styles.datePill}>
                    <TouchableOpacity onPress={() => changeDate(-1)}>
                      <MaterialCommunityIcons name="chevron-left" size={20} color={theme.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                      setPickerDate(new Date(selectedDate));
                      setCalendarView('day');
                      setShowCalendar(true);
                    }}><Text style={styles.dateText}>{formatDate(selectedDate)}</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => changeDate(1)}>
                      <MaterialCommunityIcons name="chevron-right" size={20} color={theme.primary} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* MIDDLE ROW: Calories Progress */}
                <View style={{ width: '100%', marginBottom: 2 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2, alignItems: 'flex-end' }}>
                        <Text style={[styles.cardLabel, { fontSize: 18 }]}>Calories</Text>
                        <Text style={[styles.subtext, { fontSize: 14 }]}>
                            <Text style={[styles.highlightText, { fontSize: 18 }]}>{dayTotals.calories}</Text> / {calGoal} kcal
                        </Text>
                    </View>
                    <View style={{ height: 3, backgroundColor: theme.underlineColor, borderRadius: 1.5, marginBottom: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 1, elevation: 2 }} />
                </View>

                {/* BOTTOM ROW: Macros */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
                    {[
                        { label: 'Protein', value: dayTotals.protein, goal: pGoal, unit: 'g' },
                        { label: 'Carbs', value: dayTotals.carbs, goal: cGoal, unit: 'g' },
                        { label: 'Fat', value: dayTotals.fat, goal: fGoal, unit: 'g' },
                        { label: 'Water', value: waterTotal.toFixed(1), goal: useMetric ? (parseFloat(waterGoal) || 2.0) : (parseInt(waterGoal) || 64), unit: useMetric ? 'L' : 'oz' }
                    ].map((macro, index) => (
                        <View key={index} style={{ alignItems: 'center' }}>
                            <Text style={[styles.subtext, { fontSize: 14, marginBottom: 4, fontWeight: '500' }]}>{macro.label}</Text>
                            <Text>
                                <Text style={[styles.highlightText, { fontSize: 16 }]}>{macro.value}</Text>
                                <Text style={[styles.subtext, { fontSize: 12 }]}> / {macro.goal}{macro.unit}</Text>
                            </Text>
                        </View>
                    ))}
                </View>
              </>
            ) : activeTab === 'Trends' ? (
              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: 5, position: 'relative' }}>
                <Text style={[styles.logCardTitle, { fontSize: 24, position: 'absolute', left: -10 }]}>Trends</Text>
                
                <View style={styles.datePill}>
                  <TouchableOpacity onPress={() => changeWeek(-1)}>
                    <MaterialCommunityIcons name="chevron-left" size={20} color={theme.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setTrendsDate(getEndOfWeek(new Date()))}>
                    <Text style={styles.dateText}>{formatWeekRange(trendsDate)}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => changeWeek(1)}>
                    <MaterialCommunityIcons name="chevron-right" size={20} color={theme.primary} />
                  </TouchableOpacity>
                </View>

                <AnimatedTouchableOpacity 
                  style={{ 
                      width: 36, 
                      height: 36, 
                      borderRadius: 18,
                      backgroundColor: theme.surface,
                      justifyContent: 'center',
                      alignItems: 'center',
                      transform: [{ scale: scaleAnim }],
                      position: 'absolute',
                      right: 0,
                    }}
                  onPress={() => {
                    setExportStep('type');
                    setExportType('weekly');
                    setExportDate(new Date());
                    setShowExportModal(true);
                  }}
                >
                  <Ionicons name="share-outline" size={20} color={theme.primary} />
                </AnimatedTouchableOpacity>
              </View>
            ) : (
              <>
                <View style={{ zIndex: 10, flex: 1 }}>
                  {activeTab === 'Home' ? (
                    <View style={{ marginTop: -10 }}>
                      <Text style={[styles.logCardTitle, { fontSize: 32, marginBottom: 0, fontFamily: 'DancingScript_700Bold' }]}>{firstName || 'John'},</Text>
                      <Text style={[styles.cardLabel, { fontSize: 22, marginTop: 0, fontFamily: 'DancingScript_400Regular', color: effectiveThemeMode === 'dark' ? '#FFFFFF' : '#000000' }]}>{quote || 'Believe in yourself'}</Text>
                    </View>
                  ) : (
                    <Text style={styles.headerTitle}>{activeTab.toUpperCase()}</Text>
                  )}
                </View>

                {activeTab === 'Home' && (
                  <View style={{ alignItems: 'flex-end' }}>
                    <AnimatedTouchableOpacity 
                      onPress={() => {
                        setIsEditingProfile(true);
                        setShowOnboarding(true);
                        setShowDashboard(false);
                        setAppSettingsExpanded(true);
                        setPersonalInfoExpanded(false);
                        setGoalsExpanded(false);
                      }}
                      style={{ 
                        marginBottom: 5,
                        transform: [{ scale: scaleAnim }],
                        width: 36, 
                        height: 36, 
                        borderRadius: 18,
                        backgroundColor: theme.surface,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                        <Ionicons name="settings-outline" size={20} color={theme.primary} />
                    </AnimatedTouchableOpacity>
                    <Text style={{ color: theme.text, fontSize: 14, fontWeight: 'bold' }}>
                      {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}
                    </Text>
                  </View>
                )}
              </>
            )}
          </View>

          {/* CONTENT AREA */}
          <View style={styles.tabContent}>
            {activeTab === 'Home' && (
              <ScrollView 
                style={{ width: '100%' }} 
                contentContainerStyle={styles.homeScrollContent} 
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={['#FF0000', '#FF7F00', '#FFFF00', '#008000', '#0000FF', '#4B0082', '#EE82EE']}
                    tintColor={theme.primary}
                  />
                }
              >
                
                {/* CALORIES CARD */}
                <LinearGradient colors={theme.gradientColors} style={styles.homeCard}>
                  <View style={{ marginBottom: 10 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={[styles.cardTitle, { marginBottom: 5 }]}>Calories</Text>
                      <AnimatedTouchableOpacity 
                        style={{
                          transform: [{ scale: scaleAnim }],
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: theme.surface,
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginBottom: 5,
                          marginTop: -10,
                        }}
                        onPress={() => setShowWaterModal(true)}
                      >
                        <Ionicons name="water-outline" size={20} color={theme.primary} />
                      </AnimatedTouchableOpacity>
                    </View>
                    <View style={{ height: 3, backgroundColor: theme.underlineColor, borderRadius: 1.5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 1, elevation: 2 }} />
                  </View>
                  
                  <View style={styles.cardRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="flame" size={20} color="#FF3B30" style={{ marginRight: 8 }} />
                      <Text style={[styles.cardLabel, { fontSize: 18 }]}>Consumed</Text>
                    </View>
                    <Text style={styles.cardValueText}>
                      <Text style={[styles.highlightText, { fontSize: 18 }]}>{dayTotals.calories}</Text>
                      <Text style={[styles.subtext, { fontSize: 14 }]}> / {calGoal} kcal</Text>
                    </Text>
                  </View>
                  <View style={styles.progressBarContainer}>
                    <Animated.View style={[styles.progressBarFill, { 
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${Math.min((dayTotals.calories / calGoal) * 100, 100)}%`]
                        }) 
                      }]}>
                      <LinearGradient
                        colors={['#5AC8FA', '#007AFF']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      >
                      </LinearGradient>
                    </Animated.View>
                  </View>

                  <View style={styles.macroGrid}>
                    {[
                      { label: 'Protein', val: dayTotals.protein, goal: pGoal, unit: 'g', color: '#FF3B30', icon: 'barbell' },
                      { label: 'Carbs', val: dayTotals.carbs, goal: cGoal, unit: 'g', color: '#34C759', icon: 'flash' },
                      { label: 'Fats', val: dayTotals.fat, goal: fGoal, unit: 'g', color: '#FF9500', icon: 'water' },
                      { label: 'Water', val: waterTotal.toFixed(1), goal: useMetric ? (parseFloat(waterGoal) || 2.0) : (parseInt(waterGoal) || 64), unit: useMetric ? 'L' : 'oz', color: '#5AC8FA', icon: 'water-outline' },
                    ].map((m, i) => (
                      <View key={i} style={styles.macroItem}>
                        <Ionicons name={m.icon} size={24} color={m.color} style={{ marginBottom: 5 }} />
                        <Text style={[styles.highlightText, { fontSize: 14 }]}>{m.label}</Text>
                        <Text style={[styles.subtext, { fontSize: 13 }]}>{m.val} / {m.goal}{m.unit}</Text>
                      </View>
                    ))}
                  </View>
                </LinearGradient>

                {/* ACTIVITY CARD */}
                <LinearGradient colors={theme.gradientColors} style={[styles.homeCard, { paddingBottom: 12 }]}>
                  <View style={{ marginBottom: 10 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={[styles.cardTitle, { marginBottom: 5 }]}>Activity</Text>
                      <AnimatedTouchableOpacity 
                        style={{
                          transform: [{ scale: scaleAnim }],
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: theme.surface,
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginBottom: 5,
                          marginTop: -10,
                        }}
                        onPress={() => setShowSleepModal(true)}
                      >
                        <Ionicons name="bed" size={20} color="#5856D6" />
                      </AnimatedTouchableOpacity>
                    </View>
                    <View style={{ height: 3, backgroundColor: theme.underlineColor, borderRadius: 1.5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 1, elevation: 2 }} />
                  </View>
                  
                  {/* Steps */}
                  <View style={styles.cardRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="footsteps" size={20} color="#AF52DE" style={{ marginRight: 8 }} />
                      <Text style={[styles.cardLabel, { fontSize: 16 }]}>Steps</Text>
                    </View>
                    <Text style={styles.cardValueText}>
                      <Text style={[styles.highlightText, { fontSize: 16 }]}>{currentSteps.toLocaleString()}</Text>
                      <Text style={[styles.subtext, { fontSize: 14 }]}> / {stepGoal || 10000}</Text>
                    </Text>
                  </View>
                  <View style={styles.progressBarContainer}>
                    <Animated.View style={[styles.progressBarFill, { 
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${stepProgressPct}%`]
                        })
                      }]}>
                      <LinearGradient
                        colors={['#D946EF', '#AF52DE']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      >
                      </LinearGradient>
                    </Animated.View>
                  </View>

                  {/* Active Calories */}
                  <View style={styles.cardRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="flame" size={20} color="#FF3B30" style={{ marginRight: 8 }} />
                      <Text style={[styles.cardLabel, { fontSize: 16 }]}>Active Calories</Text>
                    </View>
                    <Text style={styles.cardValueText}>
                      <Text style={[styles.highlightText, { fontSize: 16 }]}>{currentActiveCals}</Text>
                      <Text style={[styles.subtext, { fontSize: 14 }]}> / {activeCalories || 500} kcal</Text>
                    </Text>
                  </View>
                  <View style={styles.progressBarContainer}>
                    <Animated.View style={[styles.progressBarFill, { 
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${activeCalProgressPct}%`]
                        })
                      }]}>
                      <LinearGradient
                        colors={['#FF6B6B', '#FF3B30']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      >
                      </LinearGradient>
                    </Animated.View>
                  </View>

                  {/* Active Time */}
                  <View style={styles.cardRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="time" size={20} color="#5856D6" style={{ marginRight: 8 }} />
                      <Text style={[styles.cardLabel, { fontSize: 16 }]}>Active Time</Text>
                    </View>
                    <Text style={styles.cardValueText}>
                      <Text style={[styles.highlightText, { fontSize: 16 }]}>{currentActiveTime}</Text>
                      <Text style={[styles.subtext, { fontSize: 14 }]}> / {activeTimeGoal || 60} min</Text>
                    </Text>
                  </View>
                  <View style={styles.progressBarContainer}>
                    <Animated.View style={[styles.progressBarFill, { 
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${activeTimeProgressPct}%`]
                        })
                      }]}>
                      <LinearGradient
                        colors={['#818CF8', '#5856D6']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      >
                      </LinearGradient>
                    </Animated.View>
                  </View>

                  {/* Sleep */}
                  <View style={styles.cardRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="bed" size={20} color="#5AC8FA" style={{ marginRight: 8 }} />
                      <Text style={[styles.cardLabel, { fontSize: 16 }]}>Sleep</Text>
                    </View>
                    <Text style={styles.cardValueText}>
                      <Text style={[styles.highlightText, { fontSize: 16 }]}>{sleepTotal}</Text>
                      <Text style={[styles.subtext, { fontSize: 14 }]}> / {sleepTarget || 8} hrs</Text>
                    </Text>
                  </View>
                  <View style={[styles.progressBarContainer, { marginBottom: 0 }]}>
                    <Animated.View style={[styles.progressBarFill, { 
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${Math.min((sleepTotal / (parseFloat(sleepTarget) || 8)) * 100, 100)}%`]
                        })
                      }]}>
                      <LinearGradient
                        colors={['#5AC8FA', '#007AFF']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      >
                      </LinearGradient>
                    </Animated.View>
                  </View>
                </LinearGradient>

                {/* BODY WEIGHT CARD */}
                <LinearGradient colors={theme.gradientColors} style={styles.homeCard}>
                  <View style={{ marginBottom: 5 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={[styles.cardTitle, { marginBottom: 2 }]}>Body Weight</Text>
                      <AnimatedTouchableOpacity 
                        style={{
                          transform: [{ scale: scaleAnim }],
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: theme.surface,
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginBottom: 5,
                          marginTop: -10,
                        }}
                        onPress={() => setShowWeightModal(true)}
                      >
                        <Ionicons name="speedometer" size={20} color={theme.text} />
                      </AnimatedTouchableOpacity>
                    </View>
                    <View style={{ height: 3, backgroundColor: theme.underlineColor, borderRadius: 1.5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 1, elevation: 2 }} />
                  </View>
                  
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, paddingHorizontal: 10 }}>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={{ color: theme.subtext, fontSize: 12, marginBottom: 2, fontWeight: '500' }}>Starting</Text>
                      <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold' }}>{startWeight} <Text style={{ fontSize: 14, fontWeight: 'normal', color: theme.subtext }}>{useMetric ? 'kg' : 'lbs'}</Text></Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={{ color: theme.subtext, fontSize: 12, marginBottom: 2, fontWeight: '500' }}>Current</Text>
                      <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold' }}>{currW} <Text style={{ fontSize: 14, fontWeight: 'normal', color: theme.subtext }}>{useMetric ? 'kg' : 'lbs'}</Text></Text>
                      {weightTrend !== 0 && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                          <Ionicons name={trendIcon} size={12} color={trendColor} />
                          <Text style={{ fontSize: 10, color: trendColor, fontWeight: 'bold' }}> {Math.abs(weightTrend).toFixed(1)}</Text>
                        </View>
                      )}
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={{ color: theme.subtext, fontSize: 12, marginBottom: 2, fontWeight: '500' }}>Goal</Text>
                      <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold' }}>{goalW} <Text style={{ fontSize: 14, fontWeight: 'normal', color: theme.subtext }}>{useMetric ? 'kg' : 'lbs'}</Text></Text>
                    </View>
                  </View>
                  
                  <View style={styles.progressBarContainer}>
                    <Animated.View style={[styles.progressBarFill, { 
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${weightProgressPct}%`]
                        })
                      }]}>
                      <LinearGradient
                        colors={weightProgressPct < 33 ? ['#FF3B30', '#FF9500'] : weightProgressPct < 66 ? ['#FF9500', '#FFCC00'] : ['#34C759', '#30D158']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      >
                      </LinearGradient>
                    </Animated.View>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
                    <Text style={[styles.subtext, { fontSize: 14, flex: 1 }]}>{weightMsg}</Text>
                    <WalkingMan color={theme.text} />
                  </View>
                </LinearGradient>

              </ScrollView>
            )}
            {activeTab === 'Log' && (
              <ScrollView 
                style={{ width: '100%' }} 
                contentContainerStyle={styles.logScrollContent}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={['#FF0000', '#FF7F00', '#FFFF00', '#008000', '#0000FF', '#4B0082', '#EE82EE']}
                    tintColor={theme.primary}
                  />
                }
              >
                {[
                  { name: 'Breakfast', icon: 'partly-sunny', color: '#F59E0B' },
                  { name: 'Lunch', icon: 'restaurant', color: theme.primary },
                  { name: 'Dinner', icon: 'moon', color: theme.accent },
                  { name: 'Snack', icon: 'cafe', color: '#8B5CF6' },
                ].map((meal, index) => {
                  const mealMacros = getMealMacros(meal.name);
                  
                  return (
                    <LogCardItem 
                      key={meal.name}
                      meal={meal}
                      theme={theme}
                      styles={styles}
                      mealMacros={mealMacros}
                      onViewLog={() => {
                        setViewLogMeal(meal.name);
                        setViewLogModalVisible(true);
                      }}
                      onAddFood={() => openFoodModal(meal.name)}
                      index={index}
                    />
                  );
                })}
              </ScrollView>
            )}
            {activeTab === 'Trends' && (
              <ScrollView 
                style={{ width: '100%' }} 
                contentContainerStyle={styles.logScrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={theme.primary}
                  />
                }
              >
                {[
                  { id: 'calories', title: 'Calories Consumed', data: getTrendData(foodLogs, 'calories'), target: parseInt(consumeCalories) || 2000, unit: 'kcal', color: '#FF3B30', type: 'bar' },
                  { id: 'steps', title: 'Steps', data: [5000, 7500, 11000, 6000, 8500, 12000, 9000], target: parseInt(stepGoal) || 10000, unit: 'steps', color: '#AF52DE', type: 'bar' },
                  { id: 'activeCalories', title: 'Active Calories', data: [300, 450, 600, 350, 500, 700, 550], target: parseInt(activeCalories) || 500, unit: 'kcal', color: '#FF9500', type: 'bar' },
                  { id: 'activeTime', title: 'Active Time', data: [30, 45, 60, 35, 50, 80, 55], target: parseInt(activeTimeGoal) || 60, unit: 'min', color: '#5856D6', type: 'bar' },
                  { id: 'sleep', title: 'Sleep', data: getTrendData(sleepLogs, 'hours'), target: parseFloat(sleepTarget) || 8, unit: 'hrs', color: '#5AC8FA', type: 'bar' },
                  { id: 'water', title: 'Water Intake', data: getTrendData(waterLogs, 'amount'), target: parseFloat(waterGoal) || (useMetric ? 2.0 : 64), unit: useMetric ? 'L' : 'oz', color: '#34C759', type: 'bar' },
                  { id: 'weight', title: 'Body Weight', data: getTrendData(weightLogs, 'weight', true), target: parseFloat(goalWeight) || (useMetric ? 70 : 154), unit: useMetric ? 'kg' : 'lbs', color: theme.text, type: 'line' },
                ].map((chart, index) => {
                  // Generate labels for the last 7 days
                  const labels = Array.from({ length: 7 }, (_, i) => {
                    const d = new Date(trendsDate);
                    d.setDate(d.getDate() - (6 - i));
                    return `${d.getMonth() + 1}/${d.getDate()}`;
                  });
                  
                  const chartLabels = labels;

                  return (
                    <InteractiveChart 
                      key={chart.id} 
                      id={chart.id}
                      data={chart.data} 
                      labels={chartLabels} 
                      target={chart.target} 
                      color={chart.color} 
                      unit={chart.unit} 
                      theme={theme} 
                      title={chart.title}
                      type={chart.type}
                      styles={styles}
                    />
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* BOTTOM TAB BAR */}
          <View style={styles.tabBar}>
            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Home')}>
              <MaterialCommunityIcons name={activeTab === 'Home' ? "home" : "home-outline"} size={32} color={activeTab === 'Home' ? theme.primary : '#8E8E93'} />
              <Text style={[styles.tabText, activeTab === 'Home' && styles.tabTextActive]}>Home</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Log')}>
              <MaterialCommunityIcons name="format-list-bulleted" size={32} color={activeTab === 'Log' ? theme.primary : '#8E8E93'} />
              <Text style={[styles.tabText, activeTab === 'Log' && styles.tabTextActive]}>Log</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Trends')}>
              <MaterialCommunityIcons name="poll" size={32} color={activeTab === 'Trends' ? theme.primary : '#8E8E93'} />
              <Text style={[styles.tabText, activeTab === 'Trends' && styles.tabTextActive]}>Trends</Text>
            </TouchableOpacity>
          </View>

          {/* FOOD LOGGING MODAL */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <KeyboardAvoidingView 
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.modalContainer}
            > 
              <View style={styles.modalContent}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                  <Text style={styles.modalTitle}>{isAddingCustom ? 'New Food' : `Log ${selectedMeal}`}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {!isAddingCustom && (
                      <TouchableOpacity onPress={() => setIsAddingCustom(true)} style={{ marginRight: 15 }}>
                        <MaterialCommunityIcons name="plus" size={28} color={theme.primary} />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity onPress={() => setModalVisible(false)}>
                      <MaterialCommunityIcons name="close" size={24} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                {isAddingCustom ? (
                  <View>
                    <View style={styles.inputGroup}>
                      <View style={styles.inputWrapper}>
                        <TextInput style={styles.input} placeholder="Food Name" placeholderTextColor={theme.subtext} value={customFoodName} onChangeText={setCustomFoodName} />
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                        <View style={styles.inputWrapper}>
                          <TextInput style={styles.input} placeholder="Cals" placeholderTextColor={theme.subtext} keyboardType="numeric" value={customCalories} onChangeText={setCustomCalories} />
                        </View>
                      </View>
                      <View style={[styles.inputGroup, { flex: 1 }]}>
                        <View style={styles.inputWrapper}>
                          <TextInput style={styles.input} placeholder="Prot (g)" placeholderTextColor={theme.subtext} keyboardType="numeric" value={customProtein} onChangeText={setCustomProtein} />
                        </View>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                        <View style={styles.inputWrapper}>
                          <TextInput style={styles.input} placeholder="Carbs (g)" placeholderTextColor={theme.subtext} keyboardType="numeric" value={customCarbs} onChangeText={setCustomCarbs} />
                        </View>
                      </View>
                      <View style={[styles.inputGroup, { flex: 1 }]}>
                        <View style={styles.inputWrapper}>
                          <TextInput style={styles.input} placeholder="Fat (g)" placeholderTextColor={theme.subtext} keyboardType="numeric" value={customFat} onChangeText={setCustomFat} />
                        </View>
                      </View>
                    </View>
                  </View>
                ) : (
                  <>
                    <View style={[styles.inputGroup, { marginBottom: 10 }]}>
                      <View style={styles.inputWrapper}>
                        <TextInput
                          style={styles.input}
                          placeholder="Search food (e.g. Apple, Pasta)"
                          placeholderTextColor={theme.subtext}
                          value={foodName}
                          onChangeText={setFoodName}
                          onSubmitEditing={() => searchFood(foodName)}
                          returnKeyType="search"
                        />
                        <TouchableOpacity onPress={() => searchFood(foodName)}>
                          {isSearching ? (
                            <ActivityIndicator size="small" color={theme.primary} />
                          ) : (
                            <Ionicons name="search" size={24} color={theme.primary} />
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Search Results List */}
                    {searchResults.length > 0 && (
                      <View style={{ maxHeight: 150, marginBottom: 15, backgroundColor: theme.surfaceHighlight, borderRadius: 12, overflow: 'hidden' }}>
                        <ScrollView nestedScrollEnabled={true}>
                          {searchResults.map((item, index) => (
                            <TouchableOpacity 
                              key={index} 
                              style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: theme.border }}
                              onPress={() => selectFood(item)}
                            >
                              <Text style={{ color: theme.text, fontWeight: '600' }}>{item.product_name}</Text>
                              <Text style={{ color: theme.subtext, fontSize: 12 }}>
                                {Math.round(item.nutriments?.['energy-kcal_100g'] || 0)} kcal • 
                                P: {Math.round(item.nutriments?.['proteins_100g'] || 0)}g
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    )}
                  </>
                )}

                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.cancelButton]} 
                    onPress={() => {
                      if (isAddingCustom) setIsAddingCustom(false);
                      else setModalVisible(false);
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.saveButton]} 
                    onPress={isAddingCustom ? saveCustomFood : saveFoodLog}
                  >
                    <Text style={styles.saveButtonText}>{isAddingCustom ? 'Save Food' : 'Add Log'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>

          {/* VIEW LOG MODAL */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={viewLogModalVisible}
            onRequestClose={() => setViewLogModalVisible(false)}
          >
            <View style={styles.modalContainer}>
                <View style={[styles.modalContent, { maxHeight: '70%' }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                        <Text style={styles.modalTitle}>{viewLogMeal} Logs</Text>
                        <TouchableOpacity onPress={() => setViewLogModalVisible(false)}>
                            <MaterialCommunityIcons name="close" size={24} color={theme.text} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView>
                        {getMealLogs(viewLogMeal).length > 0 ? (
                            getMealLogs(viewLogMeal).map((log) => (
                                <View key={log.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ color: theme.text, fontSize: 16, fontWeight: '500' }}>{log.name}</Text>
                                        <Text style={{ color: theme.subtext, fontSize: 14 }}>{log.calories} kcal</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => deleteFoodLog(log.id)} style={{ padding: 8 }}>
                                        <MaterialCommunityIcons name="trash-can-outline" size={22} color={theme.accent} />
                                    </TouchableOpacity>
                                </View>
                            ))
                        ) : (
                            <Text style={{ color: theme.subtext, textAlign: 'center', marginTop: 20, fontStyle: 'italic' }}>No items logged for this meal.</Text>
                        )}
                    </ScrollView>
                </View>
            </View>
          </Modal>

          {/* CALENDAR MODAL */}
          <Modal
            animationType="fade"
            transparent={true}
            visible={showCalendar}
            onRequestClose={() => setShowCalendar(false)}
          >
            <TouchableOpacity 
              style={styles.modalContainer} 
              activeOpacity={1} 
              onPress={() => setShowCalendar(false)}
            >
              <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalContent}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  {calendarView === 'day' && (
                    <TouchableOpacity onPress={() => {
                      const d = new Date(pickerDate);
                      d.setMonth(d.getMonth() - 1);
                      setPickerDate(d);
                    }}>
                      <MaterialCommunityIcons name="chevron-left" size={28} color={theme.text} />
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity onPress={() => {
                    if (calendarView === 'day') setCalendarView('month');
                    else if (calendarView === 'month') setCalendarView('year');
                    else setCalendarView('day');
                  }} style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.modalTitle}>
                      {calendarView === 'day' ? pickerDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) :
                       calendarView === 'month' ? pickerDate.getFullYear() : 'Select Year'}
                    </Text>
                  </TouchableOpacity>

                  {calendarView === 'day' && (
                    <TouchableOpacity onPress={() => {
                      const d = new Date(pickerDate);
                      d.setMonth(d.getMonth() + 1);
                      setPickerDate(d);
                    }}>
                      <MaterialCommunityIcons name="chevron-right" size={28} color={theme.text} />
                    </TouchableOpacity>
                  )}
                </View>

                <View>
                  {calendarView === 'day' && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                      {['S','M','T','W','T','F','S'].map((d, i) => (
                        <View key={i} style={{ width: '14.28%', alignItems: 'center', marginBottom: 10 }}><Text style={{ color: theme.subtext, fontWeight: 'bold' }}>{d}</Text></View>
                      ))}
                      {(() => {
                        const daysInMonth = new Date(pickerDate.getFullYear(), pickerDate.getMonth() + 1, 0).getDate();
                        const firstDay = new Date(pickerDate.getFullYear(), pickerDate.getMonth(), 1).getDay();
                        const days = [];
                        for(let i=0; i<firstDay; i++) days.push(<View key={`empty-${i}`} style={{ width: '14.28%', height: 40 }} />);
                        for(let i=1; i<=daysInMonth; i++) {
                          const isSelected = selectedDate.getDate() === i && selectedDate.getMonth() === pickerDate.getMonth() && selectedDate.getFullYear() === pickerDate.getFullYear();
                          days.push(
                            <TouchableOpacity key={i} style={{ width: '14.28%', height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: isSelected ? theme.primary : 'transparent', borderRadius: 20 }} onPress={() => {
                              const newDate = new Date(pickerDate);
                              newDate.setDate(i);
                              setSelectedDate(newDate);
                              setShowCalendar(false);
                            }}>
                              <Text style={{ color: isSelected ? '#FFF' : theme.text }}>{i}</Text>
                            </TouchableOpacity>
                          );
                        }
                        return days;
                      })()}
                    </View>
                  )}
                  {calendarView === 'month' && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                      {Array.from({ length: 12 }, (_, i) => i).map(m => (
                        <TouchableOpacity key={m} style={{ width: '30%', paddingVertical: 15, alignItems: 'center', backgroundColor: pickerDate.getMonth() === m ? theme.surfaceHighlight : 'transparent', borderRadius: 10, marginBottom: 10 }} onPress={() => { const d = new Date(pickerDate); d.setMonth(m); setPickerDate(d); setCalendarView('day'); }}>
                          <Text style={{ color: theme.text, fontWeight: pickerDate.getMonth() === m ? 'bold' : 'normal' }}>{new Date(0, m).toLocaleDateString('en-US', { month: 'short' })}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {calendarView === 'year' && (
                    <ScrollView>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                        {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - 10 + i).map(y => (<TouchableOpacity key={y} style={{ width: '30%', paddingVertical: 15, alignItems: 'center', backgroundColor: pickerDate.getFullYear() === y ? theme.surfaceHighlight : 'transparent', borderRadius: 10, marginBottom: 10 }} onPress={() => { const d = new Date(pickerDate); d.setFullYear(y); setPickerDate(d); setCalendarView('month'); }}><Text style={{ color: theme.text, fontWeight: pickerDate.getFullYear() === y ? 'bold' : 'normal' }}>{y}</Text></TouchableOpacity>))}
                      </View>
                    </ScrollView>
                  )}
                </View>
              </View>
              </TouchableWithoutFeedback>
            </TouchableOpacity>
          </Modal>

          {/* EXPORT MODAL */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={showExportModal}
            onRequestClose={() => setShowExportModal(false)}
          >
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' }}>
              <View style={{ backgroundColor: theme.surface, paddingBottom: 40, borderTopLeftRadius: 30, borderTopRightRadius: 30, shadowColor: '#000', shadowOffset: {width: 0, height: -5}, shadowOpacity: 0.3, shadowRadius: 15, elevation: 20 }}>
                
                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {exportStep !== 'type' && (
                      <TouchableOpacity 
                        onPress={() => {
                          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                          setExportStep(exportStep === 'format' ? 'period' : 'type');
                        }} 
                        style={{ marginRight: 15, padding: 4 }}
                      >
                        <MaterialCommunityIcons name="arrow-left" size={24} color={theme.text} />
                      </TouchableOpacity>
                    )}
                    <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text }}>
                      {exportStep === 'type' ? 'Export Data' : exportStep === 'period' ? 'Select Range' : 'File Format'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowExportModal(false)} style={{ padding: 8, backgroundColor: theme.surfaceHighlight, borderRadius: 20 }}>
                    <MaterialCommunityIcons name="close" size={20} color={theme.text} />
                  </TouchableOpacity>
                </View>
                
                <View style={{ padding: 24 }}>
                  {exportStep === 'type' && (
                    <View>
                      <Text style={{ color: theme.subtext, marginBottom: 20, fontSize: 16 }}>Choose the time range for your report.</Text>
                      {[
                        { id: 'weekly', label: 'Weekly Report', icon: 'calendar-week', desc: 'Last 7 days details' },
                        { id: 'monthly', label: 'Monthly Report', icon: 'calendar-month', desc: 'Daily summary for a month' },
                        { id: 'yearly', label: 'Yearly Report', icon: 'calendar-blank', desc: 'Monthly overview for a year' }
                      ].map((item) => (
                        <TouchableOpacity 
                          key={item.id}
                          style={{ 
                            padding: 20, 
                            backgroundColor: theme.surfaceHighlight, 
                            borderRadius: 20, 
                            marginBottom: 16, 
                            flexDirection: 'row', 
                            alignItems: 'center',
                            borderWidth: 1, 
                            borderColor: theme.border
                          }}
                          onPress={() => {
                            setExportType(item.id);
                            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                            setExportStep('period');
                          }}
                        >
                          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.surface, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                            <MaterialCommunityIcons name={item.icon} size={24} color={theme.primary} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 17, fontWeight: 'bold', color: theme.text, marginBottom: 4 }}>{item.label}</Text>
                            <Text style={{ fontSize: 13, color: theme.subtext }}>{item.desc}</Text>
                          </View>
                          <MaterialCommunityIcons name="chevron-right" size={24} color={theme.subtext} />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {exportStep === 'period' && (
                    <View style={{ alignItems: 'center' }}>
                      <Text style={{ color: theme.subtext, marginBottom: 30, fontSize: 16, textAlign: 'center' }}>
                        Select the specific {exportType === 'weekly' ? 'week' : exportType === 'monthly' ? 'month' : 'year'} you want to export.
                      </Text>
                      
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: 40, backgroundColor: theme.surfaceHighlight, padding: 15, borderRadius: 24, borderWidth: 1, borderColor: theme.border }}>
                        <TouchableOpacity 
                          style={{ padding: 10, backgroundColor: theme.surface, borderRadius: 15 }}
                          onPress={() => {
                            const d = new Date(exportDate);
                            if (exportType === 'weekly') d.setDate(d.getDate() - 7);
                            else if (exportType === 'monthly') d.setMonth(d.getMonth() - 1);
                            else d.setFullYear(d.getFullYear() - 1);
                            setExportDate(d);
                          }}
                        >
                          <MaterialCommunityIcons name="chevron-left" size={28} color={theme.text} />
                        </TouchableOpacity>
                        
                        <View style={{ alignItems: 'center' }}>
                          <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text, marginBottom: 4 }}>
                            {getExportPeriodString()}
                          </Text>
                          <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '600', textTransform: 'uppercase' }}>
                            {exportType}
                          </Text>
                        </View>

                        <TouchableOpacity 
                          style={{ padding: 10, backgroundColor: theme.surface, borderRadius: 15 }}
                          onPress={() => {
                            const d = new Date(exportDate);
                            if (exportType === 'weekly') d.setDate(d.getDate() + 7);
                            else if (exportType === 'monthly') d.setMonth(d.getMonth() + 1);
                            else d.setFullYear(d.getFullYear() + 1);
                            setExportDate(d);
                          }}
                        >
                          <MaterialCommunityIcons name="chevron-right" size={28} color={theme.text} />
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity 
                        activeOpacity={0.8}
                        style={{ width: '100%' }}
                        onPress={() => {
                          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                          setExportStep('format');
                        }}
                      >
                        <LinearGradient
                          colors={[theme.primary, theme.primaryLight]}
                          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                          style={styles.actionButton}
                        >
                          <Text style={styles.actionButtonText}>Continue</Text>
                          <MaterialCommunityIcons name="arrow-right" size={24} color="#FFF" />
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  )}

                  {exportStep === 'format' && (
                    <View>
                      <Text style={{ color: theme.subtext, marginBottom: 20, fontSize: 16 }}>Select your preferred file format.</Text>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        {[
                          { id: 'csv', label: 'CSV', icon: 'file-delimited-outline', color: '#34C759', desc: 'Spreadsheet' },
                          { id: 'pdf', label: 'PDF', icon: 'file-pdf-box', color: '#FF3B30', desc: 'Document' }
                        ].map((item) => (
                          <TouchableOpacity 
                            key={item.id}
                            style={{ 
                              flex: 1, 
                              marginHorizontal: 8, 
                              padding: 24, 
                              backgroundColor: theme.surfaceHighlight, 
                              borderRadius: 24, 
                              alignItems: 'center', 
                              borderWidth: 1, 
                              borderColor: theme.border,
                              shadowColor: theme.cardShadow,
                              shadowOffset: { width: 0, height: 4 },
                              shadowOpacity: 0.1,
                              shadowRadius: 8,
                              elevation: 4
                            }}
                            onPress={() => handleExportAction(item.id)}
                            disabled={exportLoading !== null}
                          >
                            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: theme.surface, justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                              {exportLoading === item.id ? (
                                <ActivityIndicator size="small" color={item.color} />
                              ) : (
                                <MaterialCommunityIcons 
                                  name={item.icon} 
                                  size={32} 
                                  color={exportLoading ? theme.subtext : item.color} 
                                />
                              )}
                            </View>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: exportLoading && exportLoading !== item.id ? theme.subtext : theme.text, marginBottom: 4 }}>{item.label}</Text>
                            <Text style={{ fontSize: 13, color: theme.subtext }}>{item.desc}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </Modal>

          {/* WATER LOGGING MODAL */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={showWaterModal}
            onRequestClose={() => setShowWaterModal(false)}
          >
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                  <Text style={styles.modalTitle}>Log Water</Text>
                  <TouchableOpacity onPress={() => setShowWaterModal(false)}>
                    <MaterialCommunityIcons name="close" size={24} color={theme.text} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="water" size={24} color="#5AC8FA" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder={`Amount (${useMetric ? 'L' : 'oz'})`}
                      placeholderTextColor={theme.subtext}
                      keyboardType="numeric"
                      value={tempWater}
                      onChangeText={setTempWater}
                    />
                  </View>
                </View>
                <TouchableOpacity style={[styles.modalButton, styles.saveButton, { marginHorizontal: 0, flex: 0, width: '100%' }]} onPress={saveWaterLog}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>

                <View style={{ marginTop: 20, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 15 }}>
                  <Text style={{ color: theme.text, fontWeight: 'bold', marginBottom: 10 }}>{formatDate(new Date())}</Text>
                  <ScrollView style={{ maxHeight: 150 }}>
                    {waterLogs.filter(l => l.date === new Date().toDateString()).length > 0 ? (
                      waterLogs.filter(l => l.date === new Date().toDateString()).map(log => (
                        <View key={log.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                          <Text style={{ color: theme.text }}>{log.amount} {useMetric ? 'L' : 'oz'}</Text>
                          <TouchableOpacity onPress={() => deleteWaterLog(log.id)}>
                            <MaterialCommunityIcons name="trash-can-outline" size={20} color={theme.accent} />
                          </TouchableOpacity>
                        </View>
                      ))
                    ) : (
                      <Text style={{ color: theme.subtext, fontStyle: 'italic' }}>No logs for today</Text>
                    )}
                  </ScrollView>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>

          {/* WEIGHT LOGGING MODAL */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={showWeightModal}
            onRequestClose={() => setShowWeightModal(false)}
          >
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                  <Text style={styles.modalTitle}>Log Weight</Text>
                  <TouchableOpacity onPress={() => setShowWeightModal(false)}>
                    <MaterialCommunityIcons name="close" size={24} color={theme.text} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="speedometer" size={24} color={theme.text} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder={`Weight (${useMetric ? 'kg' : 'lbs'})`}
                      placeholderTextColor={theme.subtext}
                      keyboardType="numeric"
                      value={tempWeight}
                      onChangeText={setTempWeight}
                    />
                  </View>
                </View>
                <TouchableOpacity style={[styles.modalButton, styles.saveButton, { marginHorizontal: 0, flex: 0, width: '100%' }]} onPress={saveWeightLog}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>

                <View style={{ marginTop: 20, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 15 }}>
                  <Text style={{ color: theme.text, fontWeight: 'bold', marginBottom: 10 }}>History</Text>
                  <ScrollView style={{ maxHeight: 150 }}>
                    {weightLogs.length > 0 ? (
                      [...weightLogs].sort((a, b) => new Date(b.date) - new Date(a.date)).map(log => (
                        <View key={log.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                          <View>
                            <Text style={{ color: theme.text, fontWeight: '600' }}>{log.weight} {useMetric ? 'kg' : 'lbs'}</Text>
                            <Text style={{ color: theme.subtext, fontSize: 12 }}>{new Date(log.date).toLocaleDateString()}</Text>
                          </View>
                          <TouchableOpacity onPress={() => confirmDeleteWeightLog(log.id)}>
                            <MaterialCommunityIcons name="trash-can-outline" size={20} color={theme.accent} />
                          </TouchableOpacity>
                        </View>
                      ))
                    ) : (
                      <Text style={{ color: theme.subtext, fontStyle: 'italic' }}>No weight records yet.</Text>
                    )}
                  </ScrollView>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>

          {/* SLEEP LOGGING MODAL */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={showSleepModal}
            onRequestClose={() => setShowSleepModal(false)}
          >
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                  <Text style={styles.modalTitle}>Log Sleep</Text>
                  <TouchableOpacity onPress={() => setShowSleepModal(false)}>
                    <MaterialCommunityIcons name="close" size={24} color={theme.text} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="bed" size={24} color="#5856D6" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Hours"
                      placeholderTextColor={theme.subtext}
                      keyboardType="numeric"
                      value={tempSleep}
                      onChangeText={setTempSleep}
                    />
                  </View>
                </View>
                <TouchableOpacity style={[styles.modalButton, styles.saveButton, { marginHorizontal: 0, flex: 0, width: '100%' }]} onPress={saveSleepLog}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>

                <View style={{ marginTop: 20, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 15 }}>
                  <Text style={{ color: theme.text, fontWeight: 'bold', marginBottom: 10 }}>{formatDate(selectedDate)}</Text>
                  <ScrollView style={{ maxHeight: 150 }}>
                    {sleepLogs.filter(l => l.date === selectedDate.toDateString()).length > 0 ? (
                      sleepLogs.filter(l => l.date === selectedDate.toDateString()).map(log => (
                        <View key={log.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                          <Text style={{ color: theme.text }}>{log.hours} hrs</Text>
                          <TouchableOpacity onPress={() => deleteSleepLog(log.id)}>
                            <MaterialCommunityIcons name="trash-can-outline" size={20} color={theme.accent} />
                          </TouchableOpacity>
                        </View>
                      ))
                    ) : (
                      <Text style={{ color: theme.subtext, fontStyle: 'italic' }}>No logs for today</Text>
                    )}
                  </ScrollView>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        </View>
      </LinearGradient>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
    <LinearGradient colors={theme.bgGradient} style={styles.container}>
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle={effectiveThemeMode === 'dark' ? "light-content" : "dark-content"} backgroundColor="transparent" translucent={true} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        {/* MODERN HEADER */}
        {!isEditingProfile && (
        <View style={{ alignItems: 'center', paddingTop: 50, paddingBottom: isLogin ? 30 : 10, paddingHorizontal: 24 }}>
          {!isLogin && (
            <TouchableOpacity onPress={handleBack} style={{ position: 'absolute', top: 50, left: 24, zIndex: 10 }}>
              <MaterialCommunityIcons name="arrow-left" size={28} color={theme.primary} />
            </TouchableOpacity>
          )}
          {isLogin && (
            <>
              <Animated.View style={[styles.logoBadge, { transform: [{ scale: scaleAnim }], width: 100, height: 100, borderRadius: 50, marginRight: 0, marginBottom: 10, shadowRadius: 20 }]}>
                <LinearGradient
                  colors={[theme.primary, theme.primaryLight]}
                  style={[styles.logoGradient, { borderRadius: 50 }]}
                >
                  <MaterialCommunityIcons name="lightning-bolt" size={50} color="#FFF" />
                </LinearGradient>
              </Animated.View>
              <View style={{ alignItems: 'center' }}>
                <Text style={[styles.headerTitle, { fontSize: 42, textAlign: 'center', marginBottom: -6, fontStyle: 'italic', fontFamily: 'Inter_900Black', letterSpacing: -1.5 }]}>MY FITNESS</Text>
                <Text style={[styles.headerSubtitle, { fontSize: 16, textAlign: 'center', letterSpacing: 8, fontWeight: '700', marginTop: 4, fontFamily: 'Inter_700Bold', color: theme.primary }]}>COMPANION</Text>
              </View>
            </>
          )}
        </View>
        )}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {isLogin && !isEditingProfile ? (
            <>
              <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Welcome Back</Text>
              <Text style={[styles.sectionSubtitle, { textAlign: 'center', marginBottom: 32 }]}>Let's crush your goals today.</Text>
              
              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail" size={24} color="#5AC8FA" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Email Address"
                    placeholderTextColor={theme.subtext}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed" size={24} color="#FF3B30" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor={theme.subtext}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={24} color={theme.subtext} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', marginBottom: 32 }}>
                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center' }}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <Ionicons name={rememberMe ? "checkbox" : "square-outline"} size={24} color={theme.primary} />
                  <Text style={{ color: theme.subtext, marginLeft: 8, fontSize: 14 }}>Remember Me</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                onPress={async () => {
                  if (!email || !password) {
                    Alert.alert("Missing Information", "Please enter your email and password.");
                    return;
                  }
                  if (!isValidEmail(email)) {
                    Alert.alert("Invalid Email", "Please enter a valid email address.");
                    return;
                  }
                  
                  try {
                    const savedUser = await AsyncStorage.getItem('userProfile');
                    if (savedUser) {
                      const user = JSON.parse(savedUser);
                      if (user.email.toLowerCase() === email.toLowerCase() && user.password === password) {
                        if (rememberMe) {
                          await AsyncStorage.setItem('isLoggedIn', 'true');
                        } else {
                          await AsyncStorage.setItem('isLoggedIn', 'false');
                        }
                        setShowDashboard(true);
                      } else {
                        Alert.alert("Login Failed", "Invalid email or password.");
                      }
                    } else {
                      Alert.alert("Account Not Found", "Please create an account first.");
                    }
                  } catch (error) {
                    Alert.alert("Error", "An error occurred during login.");
                  }
                }}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[theme.primary, theme.primaryLight]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.loginButton}
                >
                  <Text style={styles.loginButtonText}>LOG IN</Text>
                  <Ionicons name="arrow-forward" size={24} color="#FFF" />
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ marginTop: 20, alignSelf: 'center' }}
                onPress={() => {
                  setForgotEmail(email);
                  setShowForgotPassword(true);
                }}
              >
                <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 16 }}>Forgot Password?</Text>
              </TouchableOpacity>

              <View style={[styles.signupRow, { marginTop: 24 }]}>
                <Text style={styles.signupText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => setIsLogin(false)}>
                  <Text style={styles.signupLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : showOnboarding ? (
            <>
              {isEditingProfile && (
                <Text style={[styles.headerTitle, { fontSize: 34, marginBottom: 24, marginLeft: 4 }]}>Settings</Text>
              )}
              {!isEditingProfile && (
                <>
                  <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>About You</Text>
                  <Text style={[styles.sectionSubtitle, { textAlign: 'center', marginBottom: 30 }]}>Let's personalize your experience.</Text>
                </>
              )}

              {/* PERSONAL INFORMATION SECTION */}
              <View style={styles.settingSection}>
                <Text style={styles.settingSectionTitle}>Personal Information</Text>
                <View style={styles.settingCard}>
                  {isEditingProfile && (
                    <>
                      {/* First Name */}
                      <View style={styles.settingRow}>
                        <Ionicons name="person" size={24} color="#007AFF" style={styles.settingIcon} />
                        <Text style={styles.settingLabel}>First Name</Text>
                        <TextInput style={styles.settingInput} value={firstName} onChangeText={setFirstName} placeholder="First Name" placeholderTextColor={theme.subtext} />
                      </View>
                      <View style={styles.settingDivider} />

                      {/* Last Name */}
                      <View style={styles.settingRow}>
                        <Ionicons name="person" size={24} color="#007AFF" style={styles.settingIcon} />
                        <Text style={styles.settingLabel}>Last Name</Text>
                        <TextInput style={styles.settingInput} value={lastName} onChangeText={setLastName} placeholder="Last Name" placeholderTextColor={theme.subtext} />
                      </View>
                      <View style={styles.settingDivider} />
                    </>
                  )}

                  {/* Sex */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setShowGenderOptions(true)}>
                    <Ionicons name={gender === 'Female' ? 'woman' : gender === 'Male' ? 'man' : 'people'} size={24} color="#5856D6" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Sex</Text>
                    <Text style={[styles.settingValue, gender ? { color: theme.primary } : {}]}>{gender || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />
                  
                  {/* Date of Birth */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setShowDobPicker(true)}>
                    <Ionicons name="calendar" size={24} color="#FF9500" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Date of Birth</Text>
                    <Text style={[styles.settingValue, dob ? { color: theme.primary } : {}]}>{dob ? dob.toLocaleDateString() : 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Height */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setShowHeightPicker(true)}>
                    <Ionicons name="resize" size={24} color="#007AFF" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Height</Text>
                    <Text style={[styles.settingValue, height ? { color: theme.primary } : {}]}>
                      {height ? (
                        useMetric 
                          ? `${Math.floor(parseInt(height)/100)} m ${parseInt(height)%100} cm`
                          : `${Math.floor(Math.round(parseInt(height)/2.54)/12)}' ${Math.round(parseInt(height)/2.54)%12}"`
                      ) : 'Select'}
                    </Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Current Weight */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('currentWeight')}>
                    <Ionicons name="body" size={24} color="#34C759" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Starting Weight ({useMetric ? "kg" : "lbs"})</Text>
                    <Text style={[styles.settingValue, currentWeight ? { color: theme.primary } : {}]}>{currentWeight || 'Select'}</Text>
                  </TouchableOpacity>
                  
                  {isEditingProfile && (
                    <>
                      <View style={styles.settingDivider} />

                      {/* Email */}
                      <View style={styles.settingRow}>
                        <Ionicons name="mail" size={24} color="#5AC8FA" style={styles.settingIcon} />
                        <Text style={styles.settingLabel}>Email</Text>
                        <TextInput style={styles.settingInput} value={email} onChangeText={setEmail} placeholder="Enter your email" placeholderTextColor={theme.subtext} keyboardType="email-address" autoCapitalize="none" />
                      </View>
                      <View style={styles.settingDivider} />

                      {/* Phone */}
                      <View style={styles.settingRow}>
                        <Ionicons name="call" size={24} color="#34C759" style={styles.settingIcon} />
                        <Text style={styles.settingLabel}>Phone</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <TouchableOpacity 
                            style={{ flexDirection: 'row', alignItems: 'center', marginRight: 4 }}
                            onPress={() => setShowCountryPicker(true)}
                          >
                            <Text style={{ color: theme.primary, fontSize: 16 }}>+{selectedCountry.dial_code}</Text>
                            <Ionicons name="chevron-down" size={12} color={theme.primary} style={{ marginLeft: 2 }} />
                          </TouchableOpacity>
                          <TextInput style={[styles.settingInput, { flex: 0, minWidth: 120 }]} value={phoneNumber} onChangeText={handlePhoneChange} placeholder={selectedCountry.mask.replace(/9/g, '#')} placeholderTextColor={theme.subtext} keyboardType="phone-pad" maxLength={20} />
                        </View>
                      </View>
                      <View style={styles.settingDivider} />

                      {/* Password */}
                      <View style={styles.settingRow}>
                        <Ionicons name="lock-closed" size={24} color="#FF3B30" style={styles.settingIcon} />
                        <Text style={styles.settingLabel}>Password</Text>
                        <TextInput style={styles.settingInput} value={newPassword} onChangeText={setNewPassword} placeholder="Enter new password" placeholderTextColor={theme.subtext} secureTextEntry />
                      </View>
                    </>
                  )}
                </View>
              </View>

              {/* GOALS SECTION */}
              <View style={styles.settingSection}>
                <Text style={styles.settingSectionTitle}>Goals</Text>
                <View style={styles.settingCard}>
                  {/* Steps */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('steps')}>
                    <Ionicons name="footsteps" size={24} color="#AF52DE" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Steps</Text>
                    <Text style={[styles.settingValue, stepGoal ? { color: theme.primary } : {}]}>{stepGoal || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Goal Weight */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('goalWeight')}>
                    <Ionicons name="trophy" size={24} color="#FFCC00" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Weight ({useMetric ? "kg" : "lbs"})</Text>
                    <Text style={[styles.settingValue, goalWeight ? { color: theme.primary } : {}]}>{goalWeight || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Calories */}
                  <TouchableOpacity style={styles.settingRow} onPress={openMacroModal}>
                    <Ionicons name="flame" size={24} color="#FF3B30" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Intake Calories</Text>
                    <Text style={[styles.settingValue, consumeCalories ? { color: theme.primary } : {}]}>{consumeCalories || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Active Calories */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('activeCalories')}>
                    <Ionicons name="flash" size={24} color="#FF9500" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Active Calories</Text>
                    <Text style={[styles.settingValue, activeCalories ? { color: theme.primary } : {}]}>{activeCalories || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Active Time */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('activeTime')}>
                    <Ionicons name="time" size={24} color="#5856D6" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Active Time (min)</Text>
                    <Text style={[styles.settingValue, activeTimeGoal ? { color: theme.primary } : {}]}>{activeTimeGoal || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Water */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('water')}>
                    <Ionicons name="water" size={24} color="#5AC8FA" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Water ({useMetric ? "L" : "oz"})</Text>
                    <Text style={[styles.settingValue, waterGoal ? { color: theme.primary } : {}]}>{waterGoal || 'Select'}</Text>
                  </TouchableOpacity>
                  <View style={styles.settingDivider} />

                  {/* Sleep */}
                  <TouchableOpacity style={styles.settingRow} onPress={() => setActivePicker('sleep')}>
                    <Ionicons name="bed" size={24} color="#5856D6" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Sleep (hrs)</Text>
                    <Text style={[styles.settingValue, sleepTarget ? { color: theme.primary } : {}]}>{sleepTarget || 'Select'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* APP SETTINGS SECTION */}
              <View style={styles.settingSection}>
                <Text style={styles.settingSectionTitle}>App Settings</Text>
                <View style={styles.settingCard}>
                  {/* Theme Selector */}
                  <View style={[styles.settingRow, { flexDirection: 'column', alignItems: 'stretch', paddingVertical: 16 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                      <Ionicons name="moon" size={24} color="#5856D6" style={styles.settingIcon} />
                      <Text style={styles.settingLabel}>Appearance</Text>
                    </View>
                    <View style={{ flexDirection: 'row', backgroundColor: theme.surfaceHighlight, borderRadius: 10, padding: 4 }}>
                      {['System', 'Light', 'Dark'].map((mode) => (
                        <TouchableOpacity
                          key={mode}
                          style={{
                            flex: 1,
                            paddingVertical: 8,
                            alignItems: 'center',
                            borderRadius: 10,
                            backgroundColor: themeMode === mode.toLowerCase() ? theme.surface : 'transparent',
                            shadowColor: themeMode === mode.toLowerCase() ? '#000' : 'transparent',
                            shadowOpacity: themeMode === mode.toLowerCase() ? 0.1 : 0,
                            shadowRadius: 2,
                            elevation: themeMode === mode.toLowerCase() ? 2 : 0,
                          }}
                          onPress={() => setThemeMode(mode.toLowerCase())}
                        >
                          <Text style={{ 
                            color: themeMode === mode.toLowerCase() ? theme.text : theme.subtext,
                            fontWeight: '600'
                          }}>{mode}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  <View style={styles.settingDivider} />

                  {/* Accent Color */}
                  <View style={[styles.settingRow, { paddingVertical: 16 }]}>
                    <Text style={[styles.settingLabel, { marginRight: 10 }]}>Accent Color</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {['#007AFF', '#AF52DE', '#FF2D55', '#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#5AC8FA', '#5856D6'].map((color) => (
                        <TouchableOpacity
                          key={color}
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            backgroundColor: color,
                            marginRight: 12,
                            borderWidth: 3,
                            borderColor: (customAccentColor || baseTheme.primary) === color ? theme.text : 'transparent',
                            justifyContent: 'center',
                            alignItems: 'center'
                          }}
                          onPress={() => setCustomAccentColor(color)}
                        >
                          {(customAccentColor || baseTheme.primary) === color && (
                            <MaterialCommunityIcons name="check" size={20} color="#FFF" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                  <View style={styles.settingDivider} />

                  {/* Notifications */}
                  <View style={styles.settingRow}>
                    <Ionicons name="notifications" size={24} color="#FF3B30" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Notifications</Text>
                    <Switch
                      trackColor={{ false: theme.border, true: theme.primary }}
                      thumbColor={"#FFF"}
                      onValueChange={setNotificationsEnabled}
                      value={notificationsEnabled}
                    />
                  </View>
                  <View style={styles.settingDivider} />

                  {/* Units */}
                  <View style={styles.settingRow}>
                    <Ionicons name="options" size={24} color="#8E8E93" style={styles.settingIcon} />
                    <Text style={styles.settingLabel}>Units ({useMetric ? 'Metric' : 'Imperial'})</Text>
                    <Switch
                      trackColor={{ false: theme.border, true: theme.primary }}
                      thumbColor={"#FFF"}
                      onValueChange={toggleUnits}
                      value={useMetric}
                    />
                  </View>
                </View>
              </View>

              <View style={{ marginTop: 10, marginBottom: 40 }}>
                <TouchableOpacity 
                  onPress={async () => {
                    if (!isValidEmail(email)) {
                      Alert.alert("Invalid Email", "Please enter a valid email address.");
                      return;
                    }
                    if (isEditingProfile) {
                      // Update stored data
                      const userData = { 
                        firstName, lastName, email, phoneNumber, password,
                        gender, dob, height, currentWeight, useMetric,
                        proteinGoal, carbsGoal, fatGoal, consumeCalories, stepGoal, goalWeight, activeCalories, activeTimeGoal, waterGoal, sleepTarget
                      };
                      await AsyncStorage.setItem('userProfile', JSON.stringify(userData));
                      
                      Alert.alert("Success", "Your profile has been updated successfully.");
                      setIsEditingProfile(false);
                      setShowOnboarding(false);
                      setShowDashboard(true);
                    } else {
                      if (!gender || !dob || !height || !currentWeight) {
                        Alert.alert("Incomplete Profile", "Please fill in all personal information fields.");
                        return;
                      }
                      
                      // Save full profile
                      const userData = { 
                        firstName, lastName, email, phoneNumber, password,
                        gender, dob, height, currentWeight, useMetric,
                        proteinGoal, carbsGoal, fatGoal, consumeCalories, stepGoal, goalWeight, activeCalories, activeTimeGoal, waterGoal, sleepTarget
                      };
                      await AsyncStorage.setItem('userProfile', JSON.stringify(userData));
                      await AsyncStorage.setItem('isLoggedIn', 'true');
                      
                      setShowDashboard(true);
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[theme.primary, theme.primaryLight]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.actionButton}
                  >
                    <Text style={styles.actionButtonText}>{isEditingProfile ? "Save Changes" : "Complete Profile"}</Text>
                    <MaterialCommunityIcons name="check-circle-outline" size={24} color="#FFF" />
                  </LinearGradient>
                </TouchableOpacity>

                {isEditingProfile && (
                  <>
                    <TouchableOpacity 
                      style={[styles.signOutButton, { borderColor: theme.subtext }]}
                      onPress={() => {
                        Alert.alert(
                          "Discard Changes?",
                          "Are you sure you want to discard your changes? Any unsaved edits will be lost.",
                          [
                            { text: "Cancel", style: "cancel" },
                            { text: "Discard", style: "destructive", onPress: handleBack }
                          ]
                        );
                      }}
                    >
                      <Text style={[styles.signOutButtonText, { color: theme.text }]}>Discard Changes</Text>
                      <MaterialCommunityIcons name="close-circle-outline" size={24} color={theme.text} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.signOutButton}
                      onPress={async () => {
                        await AsyncStorage.setItem('isLoggedIn', 'false');
                        setIsEditingProfile(false);
                        setShowOnboarding(false);
                        setShowDashboard(false);
                        setIsLogin(true);
                      }}
                    >
                      <Text style={styles.signOutButtonText}>Sign Out</Text>
                      <MaterialCommunityIcons name="logout-variant" size={24} color={theme.accent} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.signOutButton}
                      onPress={() => setShowDeleteConfirmation(true)}
                    >
                      <Text style={styles.signOutButtonText}>Delete Account</Text>
                      <Ionicons name="trash-outline" size={24} color={theme.accent} />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </>
          ) : showUserTypeSelection ? (
            showPersonalOptions ? (
              <>
                <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Personal Plan</Text>
                <Text style={[styles.sectionSubtitle, { textAlign: 'center', marginBottom: 30 }]}>Choose your path.</Text>

                <View style={{ flexDirection: 'column' }}>
                  <TouchableOpacity 
                    style={styles.typeButton}
                    onPress={() => {
                      setShowOnboarding(true);
                      setPersonalInfoExpanded(true);
                      setGoalsExpanded(true);
                    }}
                  >
                    <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center' }}>
                      <Ionicons name="person" size={28} color={theme.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 15 }}>
                      <Text style={[styles.typeButtonText, { marginLeft: 0, fontSize: 18 }]}>Self Guided</Text>
                      <Text style={{ color: theme.subtext, marginTop: 4, fontSize: 14 }}>Set your own goals and pace</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color={theme.subtext} />
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.typeButton}
                    onPress={() => Alert.alert("Coming Soon", "This feature is under construction.")}
                  >
                    <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center' }}>
                      <Ionicons name="briefcase" size={28} color={theme.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 15 }}>
                      <Text style={[styles.typeButtonText, { marginLeft: 0, fontSize: 18 }]}>Work with Coach</Text>
                      <Text style={{ color: theme.subtext, marginTop: 4, fontSize: 14 }}>Get expert guidance and plans</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color={theme.subtext} />
                  </TouchableOpacity>
                </View>
              </>
            ) : (
            <>
              <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Select Account Type</Text>
              <Text style={[styles.sectionSubtitle, { textAlign: 'center', marginBottom: 30 }]}>How will you use the app?</Text>

              <View style={{ flexDirection: 'column' }}>
                <TouchableOpacity 
                  style={styles.typeButton} 
                  onPress={() => setShowPersonalOptions(true)}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="person" size={28} color={theme.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={[styles.typeButtonText, { marginLeft: 0, fontSize: 18 }]}>Personal Use</Text>
                    <Text style={{ color: theme.subtext, marginTop: 4, fontSize: 14 }}>Track your own fitness journey</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={theme.subtext} />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.typeButton}
                  onPress={() => Alert.alert("Coming Soon", "This feature is under construction.")}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="briefcase" size={28} color={theme.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={[styles.typeButtonText, { marginLeft: 0, fontSize: 18 }]}>Fitness Coach</Text>
                    <Text style={{ color: theme.subtext, marginTop: 4, fontSize: 14 }}>Manage clients and diet plans</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={theme.subtext} />
                </TouchableOpacity>
              </View>
            </>
            )
          ) : (
            <>
              <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Create Account</Text>
              <Text style={[styles.sectionSubtitle, { textAlign: 'center', marginBottom: 40 }]}>Join the movement.</Text>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person" size={24} color="#007AFF" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="First Name"
                    placeholderTextColor={theme.subtext}
                    value={firstName}
                    onChangeText={setFirstName}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person" size={24} color="#007AFF" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Last Name"
                    placeholderTextColor={theme.subtext}
                    value={lastName}
                    onChangeText={setLastName}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail" size={24} color="#5AC8FA" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Email Address"
                    placeholderTextColor={theme.subtext}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call" size={24} color="#34C759" style={styles.inputIcon} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', borderRightWidth: 1, borderRightColor: theme.border, paddingRight: 4, marginRight: 4, height: 24 }}>
                    <TouchableOpacity 
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                      onPress={() => setShowCountryPicker(true)}
                    >
                      <Text style={{ color: theme.text, fontSize: 16, fontWeight: '600' }}>+{selectedCountry.dial_code}</Text>
                      <Ionicons name="chevron-down" size={12} color={theme.text} style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder={selectedCountry.mask.replace(/9/g, '0')}
                    placeholderTextColor={theme.subtext}
                    value={phoneNumber}
                    onChangeText={handlePhoneChange}
                    keyboardType="phone-pad"
                    maxLength={20}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed" size={24} color="#FF3B30" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor={theme.subtext}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed" size={24} color="#FF3B30" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    placeholderTextColor={theme.subtext}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 40, paddingHorizontal: 4 }}>
                <TouchableOpacity onPress={() => setAgreedToTerms(!agreedToTerms)}>
                  <Ionicons name={agreedToTerms ? "checkbox" : "square-outline"} size={24} color={agreedToTerms ? theme.primary : theme.subtext} />
                </TouchableOpacity>
                <View style={{ marginLeft: 10, flexDirection: 'row', flexWrap: 'wrap', flex: 1 }}>
                  <Text style={{ color: theme.subtext, fontSize: 14 }}>I agree to the </Text>
                  <TouchableOpacity onPress={() => Alert.alert("Terms of Service", "Terms of Service details...")}>
                    <Text style={{ color: theme.primary, fontSize: 14, fontWeight: 'bold' }}>Terms</Text>
                  </TouchableOpacity>
                  <Text style={{ color: theme.subtext, fontSize: 14 }}> and </Text>
                  <TouchableOpacity onPress={() => Alert.alert("Privacy Policy", "Privacy Policy details...")}>
                    <Text style={{ color: theme.primary, fontSize: 14, fontWeight: 'bold' }}>Privacy Policy</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity 
                style={{ marginBottom: 40, opacity: agreedToTerms ? 1 : 0.6 }} 
                onPress={() => {
                  if (!firstName || !lastName || !email || !phoneNumber || !password || !confirmPassword) {
                    Alert.alert("Missing Information", "Please fill in all fields to create an account.");
                    return;
                  }
                  if (!isValidEmail(email)) {
                    Alert.alert("Invalid Email", "Please enter a valid email address.");
                    return;
                  }
                  if (password !== confirmPassword) {
                    Alert.alert("Password Error", "Passwords do not match.");
                    return;
                  }
                  if (!agreedToTerms) {
                    Alert.alert("Agreement Required", "Please agree to the Terms of Service and Privacy Policy to continue.");
                    return;
                  }
                  
                  // Save initial data
                  const userData = { firstName, lastName, email, phoneNumber, password };
                  AsyncStorage.setItem('userProfile', JSON.stringify(userData)).catch(e => console.log(e));
                  
                  setShowUserTypeSelection(true);
                }}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[theme.primary, theme.primaryLight]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.loginButton}
                >
                  <Text style={styles.loginButtonText}>CREATE ACCOUNT</Text>
                  <Ionicons name="arrow-forward" size={24} color="#FFF" />
                </LinearGradient>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 40, paddingHorizontal: 20 }}>
                <Text style={{ color: theme.subtext, fontSize: 12, textAlign: 'center' }}>
                  By continuing, you agree to our{' '}
                </Text>
                <TouchableOpacity onPress={() => Alert.alert("Terms of Service", "Terms of Service details...")}>
                  <Text style={{ color: theme.primary, fontSize: 12, fontWeight: 'bold' }}>Terms of Service</Text>
                </TouchableOpacity>
                <Text style={{ color: theme.subtext, fontSize: 12, textAlign: 'center' }}> and </Text>
                <TouchableOpacity onPress={() => Alert.alert("Privacy Policy", "Privacy Policy details...")}>
                  <Text style={{ color: theme.primary, fontSize: 12, fontWeight: 'bold' }}>Privacy Policy</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>

        {/* DOB Picker Modal */}
        {showDobPicker && (
          Platform.OS === 'ios' ? (
            <Modal
              transparent={true}
              animationType="slide"
              visible={showDobPicker}
              onRequestClose={() => setShowDobPicker(false)}
            >
              <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <View style={{ backgroundColor: theme.surface, paddingBottom: 20 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'flex-end', padding: 10, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                    <TouchableOpacity onPress={() => setShowDobPicker(false)}>
                      <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>Done</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker value={dob || new Date(2000, 0, 1)} mode="date" display="spinner" onChange={(event, date) => { if (date) setDob(date); }} textColor={theme.text} />
                </View>
              </View>
            </Modal>
          ) : (
            <DateTimePicker
              value={dob || new Date(2000, 0, 1)}
              mode="date"
              display="spinner"
              onChange={(event, date) => { setShowDobPicker(false); if (date) setDob(date); }}
            />
          )
        )}

        {/* Height Picker Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showHeightPicker}
          onRequestClose={() => setShowHeightPicker(false)}
        >
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <View style={{ backgroundColor: theme.surface, paddingBottom: 40, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>Select Height</Text>
                <TouchableOpacity onPress={() => setShowHeightPicker(false)}>
                  <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>Done</Text>
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                {useMetric ? (
                  <>
                    <Picker
                      selectedValue={Math.floor((parseInt(height) || 170) / 100)}
                      style={{ width: 120, height: 200 }}
                      itemStyle={{ color: theme.text }}
                      onValueChange={(m) => {
                        const cm = (parseInt(height) || 170) % 100;
                        setHeight((m * 100 + cm).toString());
                      }}
                    >
                      {[0, 1, 2, 3].map(i => <Picker.Item key={i} label={`${i} m`} value={i} color={theme.text} />)}
                    </Picker>
                    <Picker
                      selectedValue={(parseInt(height) || 170) % 100}
                      style={{ width: 120, height: 200 }}
                      itemStyle={{ color: theme.text }}
                      onValueChange={(c) => {
                        const m = Math.floor((parseInt(height) || 170) / 100);
                        setHeight((m * 100 + c).toString());
                      }}
                    >
                      {Array.from({ length: 100 }, (_, i) => i).map(i => <Picker.Item key={i} label={`${i} cm`} value={i} color={theme.text} />)}
                    </Picker>
                  </>
                ) : (
                  <>
                    <Picker
                      selectedValue={Math.floor(Math.round((parseInt(height) || 170) / 2.54) / 12)}
                      style={{ width: 120, height: 200 }}
                      itemStyle={{ color: theme.text }}
                      onValueChange={(ft) => {
                        const inches = Math.round((parseInt(height) || 170) / 2.54) % 12;
                        setHeight(Math.round((ft * 12 + inches) * 2.54).toString());
                      }}
                    >
                      {Array.from({ length: 8 }, (_, i) => i + 1).map(i => <Picker.Item key={i} label={`${i} ft`} value={i} color={theme.text} />)}
                    </Picker>
                    <Picker
                      selectedValue={Math.round((parseInt(height) || 170) / 2.54) % 12}
                      style={{ width: 120, height: 200 }}
                      itemStyle={{ color: theme.text }}
                      onValueChange={(inVal) => {
                        const ft = Math.floor(Math.round((parseInt(height) || 170) / 2.54) / 12);
                        setHeight(Math.round((ft * 12 + inVal) * 2.54).toString());
                      }}
                    >
                      {Array.from({ length: 12 }, (_, i) => i).map(i => <Picker.Item key={i} label={`${i} in`} value={i} color={theme.text} />)}
                    </Picker>
                  </>
                )}
              </View>
            </View>
          </View>
        </Modal>

        {/* Generic Number Picker Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={!!activePicker}
          onRequestClose={() => setActivePicker(null)}
        >
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <View style={{ backgroundColor: theme.surface, paddingBottom: 40, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>
                  {activePicker === 'steps' ? 'Daily Steps' :
                   activePicker === 'currentWeight' ? `Weight (${useMetric ? 'kg' : 'lbs'})` :
                   activePicker === 'goalWeight' ? `Weight (${useMetric ? 'kg' : 'lbs'})` :
                   activePicker === 'activeCalories' ? 'Active Calories' :
                   activePicker === 'activeTime' ? 'Active Time (min)' :
                   activePicker === 'water' ? `Water Goal (${useMetric ? 'L' : 'oz'})` :
                   activePicker === 'sleep' ? 'Sleep Target (hrs)' : 'Select'}
                </Text>
                <TouchableOpacity onPress={() => setActivePicker(null)}>
                  <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>Done</Text>
                </TouchableOpacity>
              </View>
              <View style={{ justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <Picker
                  selectedValue={
                    activePicker === 'steps' ? (stepGoal || '10000') :
                    activePicker === 'currentWeight' ? (currentWeight || (useMetric ? '70' : '150')) :
                    activePicker === 'goalWeight' ? (goalWeight || (useMetric ? '70' : '150')) :
                    activePicker === 'activeCalories' ? (activeCalories || '500') :
                    activePicker === 'activeTime' ? (activeTimeGoal || '60') :
                    activePicker === 'water' ? (waterGoal || (useMetric ? '2.0' : '64')) :
                    activePicker === 'sleep' ? (sleepTarget || '8') : ''
                  }
                  style={{ width: width, height: 200 }}
                  itemStyle={{ color: theme.text }}
                  onValueChange={handleGoalChange}
                >
                  {activePicker === 'steps' && Array.from({length: 60}, (_, i) => ((i + 1) * 500).toString()).map(v => <Picker.Item key={v} label={v} value={v} color={theme.text} />)}
                  {(activePicker === 'currentWeight' || activePicker === 'goalWeight') && (useMetric ? Array.from({length: 271}, (_, i) => (i + 30).toString()) : Array.from({length: 541}, (_, i) => (i + 60).toString())).map(v => <Picker.Item key={v} label={v} value={v} color={theme.text} />)}
                  {activePicker === 'activeCalories' && Array.from({length: 39}, (_, i) => (100 + i * 50).toString()).map(v => <Picker.Item key={v} label={v} value={v} color={theme.text} />)}
                  {activePicker === 'activeTime' && Array.from({length: 37}, (_, i) => (15 + i * 5).toString()).map(v => <Picker.Item key={v} label={v} value={v} color={theme.text} />)}
                  {activePicker === 'water' && (useMetric ? Array.from({length: 41}, (_, i) => (1 + i * 0.1).toFixed(1)) : Array.from({length: 131}, (_, i) => (20 + i * 1).toString())).map(v => <Picker.Item key={v} label={v} value={v} color={theme.text} />)}
                  {activePicker === 'sleep' && Array.from({length: 17}, (_, i) => (4 + i * 0.5).toString()).map(v => <Picker.Item key={v} label={v} value={v} color={theme.text} />)}
                </Picker>
              </View>
            </View>
          </View>
        </Modal>

        {/* Country Picker Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showCountryPicker}
          onRequestClose={() => setShowCountryPicker(false)}
        >
          <TouchableOpacity 
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }} 
            activeOpacity={1} 
            onPress={() => setShowCountryPicker(false)}
          >
            <View style={{ backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '70%' }}>
              <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border, alignItems: 'center' }}>
                <View style={{ width: 40, height: 4, backgroundColor: theme.border, borderRadius: 2, marginBottom: 10 }} />
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>Select Country</Text>
              </View>
              <ScrollView>
                {COUNTRY_LIST.map((country) => (
                  <TouchableOpacity 
                    key={country.code} 
                    style={{ paddingVertical: 16, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                    onPress={() => { setSelectedCountry(country); setShowCountryPicker(false); setPhoneNumber(''); }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ fontSize: 24, marginRight: 12 }}>{getFlagEmoji(country.code)}</Text>
                      <Text style={{ fontSize: 16, color: theme.text, fontWeight: '500' }}>{country.name}</Text>
                    </View>
                    <Text style={{ fontSize: 16, color: theme.subtext }}>+{country.dial_code}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Gender Selection Modal */}
        <Modal
            animationType="slide"
            transparent={true}
            visible={showGenderOptions}
            onRequestClose={() => setShowGenderOptions(false)}
        >
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <View style={{ backgroundColor: theme.surface, paddingBottom: 40, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                        <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>Select Sex</Text>
                        <TouchableOpacity onPress={() => setShowGenderOptions(false)}>
                            <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>Done</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ justifyContent: 'center', alignItems: 'center', height: 200 }}>
                        <Picker
                            selectedValue={gender || 'Male'}
                            style={{ width: width, height: 200 }}
                            itemStyle={{ color: theme.text }}
                            onValueChange={(itemValue) => setGender(itemValue)}
                        >
                            <Picker.Item label="Male" value="Male" color={theme.text} />
                            <Picker.Item label="Female" value="Female" color={theme.text} />
                            <Picker.Item label="Other" value="Other" color={theme.text} />
                        </Picker>
                    </View>
                </View>
            </View>
        </Modal>

        {/* Delete Account Confirmation Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showDeleteConfirmation}
          onRequestClose={() => setShowDeleteConfirmation(false)}
        >
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <View style={{ width: '85%', backgroundColor: theme.surface, borderRadius: 24, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 10 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255, 59, 48, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                <Ionicons name="warning" size={32} color={theme.accent} />
              </View>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text, marginBottom: 8, textAlign: 'center' }}>Delete Account?</Text>
              <Text style={{ fontSize: 16, color: theme.subtext, textAlign: 'center', marginBottom: 24, lineHeight: 22 }}>This action cannot be undone. All your data will be permanently lost.</Text>
              
              <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
                <TouchableOpacity 
                  style={{ flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: theme.surfaceHighlight, marginRight: 8, alignItems: 'center' }}
                  onPress={() => setShowDeleteConfirmation(false)}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600', color: theme.text }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: theme.accent, marginLeft: 8, alignItems: 'center' }}
                  onPress={() => {
                    setShowDeleteConfirmation(false);
                    setIsEditingProfile(false);
                    setShowOnboarding(false);
                    setShowDashboard(false);
                    setIsLogin(true);
                    Alert.alert("Account Deleted", "Your account has been successfully deleted.");
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#FFF' }}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Forgot Password Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showForgotPassword}
          onRequestClose={() => setShowForgotPassword(false)}
        >
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <View style={{ width: '85%', backgroundColor: theme.surface, borderRadius: 24, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 10 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.surfaceHighlight, justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                <Ionicons name="lock-open" size={32} color={theme.primary} />
              </View>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text, marginBottom: 8, textAlign: 'center' }}>Reset Password</Text>
              <Text style={{ fontSize: 16, color: theme.subtext, textAlign: 'center', marginBottom: 24, lineHeight: 22 }}>Enter your email address and we'll send you a link to reset your password.</Text>
              
              <View style={[styles.inputGroup, { width: '100%', marginBottom: 24 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail" size={24} color="#5AC8FA" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Email Address"
                    placeholderTextColor={theme.subtext}
                    value={forgotEmail}
                    onChangeText={setForgotEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
                <TouchableOpacity 
                  style={{ flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: theme.surfaceHighlight, marginRight: 8, alignItems: 'center' }}
                  onPress={() => setShowForgotPassword(false)}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600', color: theme.text }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: theme.primary, marginLeft: 8, alignItems: 'center' }}
                  onPress={() => {
                    if (!forgotEmail) {
                        Alert.alert("Error", "Please enter your email address.");
                        return;
                    }
                    setShowForgotPassword(false);
                    Alert.alert("Email Sent", "If an account exists for " + forgotEmail + ", you will receive a password reset link shortly.");
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#FFF' }}>Send Link</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MACRO SETTINGS MODAL */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showMacroModal}
          onRequestClose={() => setShowMacroModal(false)}
        >
          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalContainer}
          >
            <View style={styles.modalContent}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                <Text style={styles.modalTitle}>Calorie & Macro Goals</Text>
                <TouchableOpacity onPress={() => setShowMacroModal(false)}>
                  <MaterialCommunityIcons name="close" size={24} color={theme.text} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.settingLabel, { marginBottom: 8 }]}>Daily Calories</Text>
              <View style={[styles.inputGroup, { marginBottom: 20 }]}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="flame" size={24} color="#FF3B30" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="2000"
                    placeholderTextColor={theme.subtext}
                    keyboardType="numeric"
                    value={tempCalories}
                    onChangeText={setTempCalories}
                  />
                </View>
              </View>

              <Text style={[styles.settingLabel, { marginBottom: 12 }]}>Macro Split (%)</Text>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={{ color: theme.subtext, fontSize: 12, marginBottom: 4 }}>Protein</Text>
                  <View style={[styles.inputWrapper, { paddingHorizontal: 10, height: 45 }]}>
                    <TextInput
                      style={[styles.input, { textAlign: 'center' }]}
                      keyboardType="numeric"
                      value={tempProteinPct}
                      onChangeText={setTempProteinPct}
                      maxLength={3}
                    />
                    <Text style={{ color: theme.subtext }}>%</Text>
                  </View>
                  <Text style={{ color: theme.primary, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
                    {Math.round(((parseInt(tempCalories)||0) * (parseInt(tempProteinPct)||0)/100)/4)}g
                  </Text>
                </View>

                <View style={{ flex: 1, marginHorizontal: 4 }}>
                  <Text style={{ color: theme.subtext, fontSize: 12, marginBottom: 4 }}>Carbs</Text>
                  <View style={[styles.inputWrapper, { paddingHorizontal: 10, height: 45 }]}>
                    <TextInput
                      style={[styles.input, { textAlign: 'center' }]}
                      keyboardType="numeric"
                      value={tempCarbsPct}
                      onChangeText={setTempCarbsPct}
                      maxLength={3}
                    />
                    <Text style={{ color: theme.subtext }}>%</Text>
                  </View>
                  <Text style={{ color: theme.primary, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
                    {Math.round(((parseInt(tempCalories)||0) * (parseInt(tempCarbsPct)||0)/100)/4)}g
                  </Text>
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={{ color: theme.subtext, fontSize: 12, marginBottom: 4 }}>Fat</Text>
                  <View style={[styles.inputWrapper, { paddingHorizontal: 10, height: 45 }]}>
                    <TextInput
                      style={[styles.input, { textAlign: 'center' }]}
                      keyboardType="numeric"
                      value={tempFatPct}
                      onChangeText={setTempFatPct}
                      maxLength={3}
                    />
                    <Text style={{ color: theme.subtext }}>%</Text>
                  </View>
                  <Text style={{ color: theme.primary, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
                    {Math.round(((parseInt(tempCalories)||0) * (parseInt(tempFatPct)||0)/100)/9)}g
                  </Text>
                </View>
              </View>

              <View style={{ alignItems: 'center', marginBottom: 20 }}>
                <Text style={{ 
                  color: (parseInt(tempProteinPct)||0) + (parseInt(tempCarbsPct)||0) + (parseInt(tempFatPct)||0) === 100 ? theme.secondary : theme.accent,
                  fontWeight: 'bold'
                }}>
                  Total: {(parseInt(tempProteinPct)||0) + (parseInt(tempCarbsPct)||0) + (parseInt(tempFatPct)||0)}%
                </Text>
              </View>

              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton, { marginHorizontal: 0, flex: 0, width: '100%' }]} 
                onPress={saveMacroSettings}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </LinearGradient>
    </SafeAreaProvider>
  );
}

const InteractiveChart = ({ id, data, labels, target, color, unit, theme, title, type = 'line', styles }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [layoutWidth, setLayoutWidth] = useState(width - 16); // Default fallback
  
  const chartHeight = 150;
  const padding = { top: 10, right: 40, bottom: 20, left: 40 };
  
  const onLayout = (event) => {
    setLayoutWidth(event.nativeEvent.layout.width);
  };

  const drawWidth = layoutWidth - padding.left - padding.right;
  const drawHeight = chartHeight - padding.top - padding.bottom;
  
  // Data processing
  const allValues = [...data, target];
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const range = maxValue - minValue || 1;
  const paddedMin = minValue - (range * 0.15); // 15% padding bottom
  const paddedMax = maxValue + (range * 0.15); // 15% padding top
  const paddedRange = paddedMax - paddedMin;

  const getY = (value) => drawHeight + padding.top - ((value - paddedMin) / paddedRange) * drawHeight;
  const getX = (index) => padding.left + (index * (drawWidth / (data.length - 1)));
  const getBarX = (index) => padding.left + (index * (drawWidth / data.length));
  const barWidth = (drawWidth / data.length) * 0.6;

  // Average
  const average = useMemo(() => Math.round(data.reduce((a, b) => a + b, 0) / data.length), [data]);

  // Interaction
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => Math.abs(gestureState.dx) > 5,
      onPanResponderGrant: (evt) => handleTouch(evt),
      onPanResponderMove: (evt) => handleTouch(evt),
      onPanResponderRelease: () => setActiveIndex(null),
      onPanResponderTerminate: () => setActiveIndex(null),
    })
  ).current;

  const handleTouch = (evt) => {
    const locationX = evt.nativeEvent.locationX;
    let index;
    
    if (type === 'line') {
      index = Math.round(((locationX - padding.left) / drawWidth) * (data.length - 1));
    } else {
      index = Math.floor(((locationX - padding.left) / drawWidth) * data.length);
    }
    
    if (index >= 0 && index < data.length) {
      setActiveIndex(index);
    }
  };

  const displayValue = activeIndex !== null ? data[activeIndex] : average;
  const displayLabel = activeIndex !== null ? labels[activeIndex] : '';

  // Path Generation
  const linePath = data.map((value, index) => 
    `${index === 0 ? 'M' : 'L'} ${getX(index)} ${getY(value)}`
  ).join(' ');

  const areaPath = `${linePath} L ${getX(data.length - 1)} ${drawHeight + padding.top} L ${getX(0)} ${drawHeight + padding.top} Z`;

  // Y Axis Ticks (Min, Mid, Max)
  let ticks = [minValue, Math.round((minValue + maxValue) / 2), maxValue];

  if (id !== 'weight') {
    ticks = ticks.filter(tick => Math.abs(getY(tick) - getY(target)) > 15);
  }

  return (
    <LinearGradient 
      colors={theme.gradientColors}
      style={[styles.homeCard, { padding: 12 }]}
      onLayout={onLayout}
    >
      {/* Dynamic Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }}>
        <View>
          <Text style={[styles.cardTitle, { marginBottom: 2, fontSize: 14, color: theme.subtext, textTransform: 'uppercase', letterSpacing: 0.5 }]}>{title}</Text>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text }}>
            {activeIndex === null && <Text style={{ fontSize: 14, color: theme.subtext, fontWeight: '600' }}>Avg: </Text>}
            {displayValue} <Text style={{ fontSize: 14, color: theme.subtext, fontWeight: '600' }}>{unit}</Text>
          </Text>
        </View>
        {activeIndex !== null && (
            <View style={{ backgroundColor: theme.surfaceHighlight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                <Text style={{ color: theme.subtext, fontSize: 12, fontWeight: '600' }}>{displayLabel}</Text>
            </View>
        )}
      </View>

      {/* Chart Area */}
      <View {...panResponder.panHandlers}>
        <Svg width={layoutWidth} height={chartHeight}>
          <Defs>
            <SvgLinearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity="0.4" />
              <Stop offset="1" stopColor={color} stopOpacity="0" />
            </SvgLinearGradient>
            <SvgLinearGradient id={`bar-gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity="1" />
              <Stop offset="1" stopColor={color} stopOpacity="0.5" />
            </SvgLinearGradient>
          </Defs>

          {/* Mesh Grid */}
          {ticks.map((tick, i) => (
            <Line
              key={`h-grid-${i}`}
              x1={padding.left}
              y1={getY(tick)}
              x2={layoutWidth - padding.right}
              y2={getY(tick)}
              stroke={theme.subtext}
              strokeWidth="1"
              opacity="0.3"
            />
          ))}
          {data.map((_, i) => {
            const x = type === 'line' ? getX(i) : getBarX(i) + (drawWidth / data.length) / 2;
            return (
              <Line
                key={`v-grid-${i}`}
                x1={x}
                y1={padding.top}
                x2={x}
                y2={drawHeight + padding.top}
                stroke={theme.subtext}
                strokeWidth="1"
                opacity="0.3"
                strokeDasharray="4, 4"
              />
            );
          })}

          {/* Y-Axis Labels */}
          {ticks.map((tick, i) => (
            <SvgText
                key={`y-${i}`}
                x={padding.left - 8}
                y={getY(tick) + 4}
                fill={theme.subtext}
                fontSize="10"
                fontWeight="600"
                textAnchor="end"
            >
                {tick}
            </SvgText>
          ))}

          {/* Target Line */}
          <Line
            x1={padding.left}
            y1={getY(target)}
            x2={layoutWidth - padding.right}
            y2={getY(target)}
            stroke={id !== 'weight' ? (theme.mode === 'dark' ? '#FFFFFF' : '#000000') : theme.subtext}
            strokeWidth={id !== 'weight' ? "2" : "1"}
            strokeDasharray={id !== 'weight' ? "" : "4, 4"}
            opacity={id !== 'weight' ? 1 : 0.3}
          />

          {id !== 'weight' && (
            <SvgText
              x={padding.left - 8}
              y={getY(target) + 4}
              fill={theme.mode === 'dark' ? '#FFFFFF' : '#000000'}
              fontSize="10"
              fontWeight="bold"
              textAnchor="end"
            >
              {target}
            </SvgText>
          )}

          {type === 'line' ? (
            <>
              <Path d={areaPath} fill={`url(#gradient-${color})`} />
              <Path d={linePath} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              
              {/* Active Indicator */}
              {activeIndex !== null && (
                <>
                  <Line
                    x1={getX(activeIndex)} y1={padding.top}
                    x2={getX(activeIndex)} y2={drawHeight + padding.top}
                    stroke={theme.border} strokeWidth="1"
                  />
                  <Circle 
                    cx={getX(activeIndex)} 
                    cy={getY(data[activeIndex])} 
                    r="6" 
                    fill={theme.surface} 
                    stroke={color} 
                    strokeWidth="3" 
                  />
                </>
              )}
            </>
          ) : (
            <>
              {data.map((val, i) => {
                const barHeight = drawHeight + padding.top - getY(val);
                const isActive = activeIndex === i;
                return (
                  <Rect
                    key={i}
                    x={getBarX(i) + (drawWidth/data.length - barWidth)/2}
                    y={getY(val)}
                    width={barWidth}
                    height={barHeight}
                    fill={color}
                    fill={`url(#bar-gradient-${color})`}
                    opacity={activeIndex === null || isActive ? 1 : 0.4}
                    rx={4}
                  />
                );
              })}
            </>
          )}

          {/* X-Axis Labels */}
          {labels.map((label, index) => {
            return (
              <SvgText
                key={index}
                x={type === 'line' ? getX(index) : getBarX(index) + (drawWidth/data.length)/2}
                y={chartHeight - 5}
                fill={theme.subtext} 
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
              >
                {label}
              </SvgText>
            );
          })}
        </Svg>
      </View>
    </LinearGradient>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 5,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: theme.text,
    letterSpacing: 1,
    fontStyle: 'italic',
  },
  headerSubtitle: {
    fontSize: 32,
    fontWeight: '300',
    color: theme.text,
    marginTop: -5,
    letterSpacing: 1,
  },
  logoBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: theme.primary,
    marginRight: 15,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 11,
    elevation: 10,
  },
  logoGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: theme.surface,
    marginHorizontal: 24,
    borderRadius: 100,
    padding: 4,
    marginBottom: 30,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 100,
  },
  toggleBtnActive: {
    backgroundColor: theme.surfaceHighlight,
  },
  toggleText: {
    color: theme.subtext,
    fontWeight: '600',
    fontSize: 16,
  },
  toggleTextActive: {
    color: theme.text,
  },
  sectionTitle: {
    fontSize: 28,
    fontFamily: 'Inter_900Black',
    color: theme.text,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: theme.subtext,
    marginBottom: 24,
    fontFamily: 'Inter_600SemiBold',
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.inputBg,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: theme.border,
  },
  inputIcon: {
    marginRight: 15,
  },
  input: {
    flex: 1,
    height: '100%',
    color: theme.text,
    fontSize: 16,
    fontWeight: '500',
  },
  forgotButton: {
    alignItems: 'flex-end',
    marginBottom: 40,
    marginTop: 10,
  },
  forgotText: {
    color: theme.subtext,
    fontWeight: '600',
    fontSize: 14,
  },
  loginButton: {
    borderRadius: 20,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter_900Black',
    marginRight: 10,
    letterSpacing: 0.5,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  typeButtonText: {
    color: theme.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 15,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  backButtonText: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupText: {
    color: theme.subtext,
    fontSize: 16,
  },
  signupLink: {
    color: theme.primary,
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 5,
  },
  dashboardContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  tabContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderCenter: {
    alignItems: 'center',
  },
  placeholderText: {
    color: theme.subtext,
    fontSize: 18,
    marginTop: 10,
    fontWeight: '600',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.background,
    paddingBottom: Platform.OS === 'ios' ? 20 : 5,
    paddingTop: 5,
    borderTopWidth: 0,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    color: theme.subtext,
    fontSize: 12,
    marginTop: 4,
  },
  tabTextActive: {
    color: theme.primary,
    fontWeight: 'bold',
  },
  logScrollContent: {
    paddingTop: 16,
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  logCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    padding: 14,
    marginBottom: 16,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: theme.shadowOpacity,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  logIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.surfaceHighlight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  logCardTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  logCardSubtitle: {
    color: theme.subtext,
    fontSize: 14,
  },
  logHeader: {
    paddingTop: 0,
    paddingBottom: 5,
  },
  dateSelectorCentered: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    color: theme.text,
    fontSize: 15,
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.85)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: theme.surface,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  modalHeader: {
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.text,
    textAlign: 'left',
    marginBottom: 0,
  },
  neonLine: {
    height: 3,
    width: '100%',
    backgroundColor: theme.primary,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
    borderRadius: 2,
    marginTop: 5,
  },
  addButton: {
    backgroundColor: theme.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 11,
    elevation: 5,
  },
  macroSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    paddingRight: 20,
  },
  macroText: {
    color: theme.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  macroLabel: {
    color: theme.subtext,
    fontSize: 12,
    fontWeight: 'normal',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: theme.surfaceHighlight,
    borderWidth: 1,
    borderColor: theme.border,
  },
  saveButton: {
    backgroundColor: theme.primary,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 13,
    elevation: 6,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButtonText: {
    color: theme.text,
    fontWeight: 'bold',
    fontSize: 16,
  },
  fieldset: {
    backgroundColor: theme.surface,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    backgroundColor: theme.surface,
  },
  accordionTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '700',
  },
  accordionContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  fieldsetTitle: {
    position: 'absolute',
    top: -10,
    left: 20,
    backgroundColor: theme.background,
    paddingHorizontal: 10,
    color: theme.primary,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  homeScrollContent: {
    paddingTop: 10,
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  homeCard: {
    borderRadius: 24,
    padding: 12,
    marginBottom: 10,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: theme.shadowOpacity,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardTitle: {
    fontSize: 20, fontWeight: 'bold', color: theme.text,
    marginBottom: 10,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardLabel: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  cardValueText: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
    borderRadius: 5,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
    overflow: 'hidden',
  },
  macroGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  macroItem: {
    alignItems: 'center',
    flex: 1,
  },
  datePill: {
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: theme.surface, 
    borderRadius: 20, 
    paddingHorizontal: 8, 
    paddingVertical: 6, 
    borderWidth: 1, 
    borderColor: theme.border 
  },
  highlightText: {
    fontSize: 18, 
    fontWeight: 'bold', 
    color: theme.text 
  },
  subtext: {
    color: theme.subtext, 
    fontSize: 12 
  },
  settingSection: {
    marginBottom: 24,
    paddingHorizontal: 0,
  },
  settingSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.subtext,
    marginBottom: 8,
    marginLeft: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingCard: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: theme.shadowOpacity,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 50,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: theme.text,
    flex: 1,
  },
  settingValue: {
    fontSize: 16,
    color: theme.subtext,
    textAlign: 'right',
  },
  settingInput: {
    fontSize: 16,
    color: theme.primary,
    textAlign: 'right',
    flex: 1,
    padding: 0,
  },
  settingDivider: {
    height: 1,
    backgroundColor: theme.border,
    marginLeft: 52,
  },
  actionButton: {
    borderRadius: 20,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
  signOutButton: {
    marginTop: 16,
    borderRadius: 20,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.accent,
    backgroundColor: theme.surface,
  },
  signOutButtonText: {
    color: theme.accent,
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
});