import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  ScrollView, 
  ActivityIndicator, 
  Image, 
  Switch, 
  Alert,
  SafeAreaView,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// ==========================================
// DIRECT NETWORK CONFIGURATION MATRIX
// ==========================================
const API_KEY = "AIzaSyBpyOsPDVmx04JPJykGnXHSDJaoDMEe3-Y";
const DB_URL = "https://student-companion-d5c11-default-rtdb.firebaseio.com/";

// --- VOLATILE MEMORY RUNTIME SESSION ---
let globalUserSession = { email: '', localId: '', idToken: '' };

const THEME = {
  light: { 
    background: '#F4F7FC', 
    card: '#FFFFFF', 
    text: '#1E293B', 
    subtext: '#64748B',
    primary: '#4F46E5', 
    secondary: '#0EA5E9',
    border: '#E2E8F0', 
    placeholder: '#94A3B8' 
  },
  dark: { 
    background: '#0F172A', 
    card: '#1E293B', 
    text: '#F8FAFC', 
    subtext: '#94A3B8',
    primary: '#6366F1', 
    secondary: '#38BDF8',
    border: '#334155', 
    placeholder: '#475569' 
  }
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- STANDARDIZED REUSABLE UI ELEMENTS ---
const CustomButton = ({ title, onPress, style, type = 'primary' }) => {
  let btnStyle = styles.btnPrimary;
  if (type === 'danger') btnStyle = styles.btnDanger;
  if (type === 'secondary') btnStyle = styles.btnSecondary;

  return (
    <TouchableOpacity style={[styles.btn, btnStyle, style]} activeOpacity={0.85} onPress={onPress}>
      <Text style={styles.btnText}>{title}</Text>
    </TouchableOpacity>
  );
};

const CustomCard = ({ children, isDark }) => {
  const currentTheme = isDark ? THEME.dark : THEME.light;
  return (
    <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
      {children}
    </View>
  );
};

const CustomInput = ({ value, onChangeText, placeholder, secureTextEntry, isDark }) => {
  const currentTheme = isDark ? THEME.dark : THEME.light;
  return (
    <TextInput
      style={[styles.input, { 
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF', 
        color: currentTheme.text,
        borderColor: currentTheme.border 
      }]}
      placeholder={placeholder}
      placeholderTextColor={currentTheme.placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      autoCapitalize="none"
    />
  );
};

// --- SCREEN 1: LOGIN ---
function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Required Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);

      globalUserSession = { email: data.email, localId: data.localId, idToken: data.idToken };
      navigation.replace('MainTabs');
    } catch (error) {
      Alert.alert('Authentication Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F4F7FC', justifyContent: 'center', padding: 24 }]}>
      <View style={styles.brandContainer}>
        <View style={styles.brandIcon}><Text style={{ fontSize: 32 }}>🎓</Text></View>
        <Text style={styles.authTitle}>Student Companion</Text>
        <Text style={styles.authSubtitle}>Sign in to access your digital workspace</Text>
      </View>
      
      <CustomInput placeholder="⚡ Email Address" value={email} onChangeText={setEmail} isDark={false} />
      <CustomInput placeholder="🔒 Account Password" value={password} onChangeText={setPassword} secureTextEntry isDark={false} />
      
      {loading ? <ActivityIndicator size="large" color="#4F46E5" style={{ marginVertical: 10 }} /> : <CustomButton title="Sign In Securely" onPress={handleLogin} />}
      
      <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={{ marginTop: 20 }}>
        <Text style={{ color: '#4F46E5', fontWeight: '600', textAlign: 'center', fontSize: 15 }}>New student? Create an account</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// --- SCREEN 2: SIGNUP ---
function SignupScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Fields Required', 'All fields are strictly required.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'The passwords provided do not match.');
      return;
    }
    setLoading(true);
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);

      Alert.alert('Success', 'Account registered successfully!', [
        { text: 'Proceed to Login', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F4F7FC', justifyContent: 'center', padding: 24 }]}>
      <Text style={[styles.authTitle, { textAlign: 'left', fontSize: 28 }]}>Get Started ✨</Text>
      <Text style={[styles.authSubtitle, { textAlign: 'left', marginBottom: 25 }]}>Sign up to initialize cloud sync databases.</Text>
      
      <CustomInput placeholder="✉️ Academic Email" value={email} onChangeText={setEmail} isDark={false} />
      <CustomInput placeholder="🔑 Password (6+ Characters)" value={password} onChangeText={setPassword} secureTextEntry isDark={false} />
      <CustomInput placeholder="🔁 Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry isDark={false} />
      
      {loading ? <ActivityIndicator size="large" color="#4F46E5" /> : <CustomButton title="Register Profile" onPress={handleSignup} />}
      
      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 20 }}>
        <Text style={{ color: '#4F46E5', fontWeight: '600', textAlign: 'center', fontSize: 15 }}>Already registered? Sign In</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// --- SCREEN 3: HOME ---
function HomeScreen({ navigation }) {
  const userEmail = globalUserSession.email || 'student@expo.io';

  const handleLogout = () => {
    globalUserSession = { email: '', localId: '', idToken: '' };
    navigation.replace('Login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F4F7FC', padding: 20 }]}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome Back! 👋</Text>
        <View style={styles.emailBadge}>
          <Text style={styles.emailText}>👤 {userEmail}</Text>
        </View>
      </View>
      
      <CustomCard isDark={false}>
        <Text style={styles.cardTitle}>📂 Central Workspace Dashboard</Text>
        <Text style={styles.cardBody}>Your centralized educational system infrastructure is primed and active. Navigate your features below:</Text>
        <View style={styles.divider} />
        <Text style={styles.bullet}>📝 <Text style={{fontWeight: '700'}}>Data Notes:</Text> Realtime Database nodes synced via REST protocols.</Text>
        <Text style={styles.bullet}>🌍 <Text style={{fontWeight: '700'}}>Explore Feeds:</Text> Monitor campus microclimates & asset matrices.</Text>
        <Text style={styles.bullet}>⚙️ <Text style={{fontWeight: '700'}}>Preferences:</Text> Persist theme variables via local AsyncStorage.</Text>
      </CustomCard>

      <View style={{ flex: 1, justifyContent: 'flex-end', marginBottom: 10 }}>
        <CustomButton title="Log Out Session" type="danger" onPress={handleLogout} />
      </View>
    </SafeAreaView>
  );
}

// --- SCREEN 4: NOTES (REST INTERACTION NODE POLLING) ---
function NotesScreen() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [syncing, setSyncing] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      const response = await fetch(`${DB_URL}/student_notes.json`);
      const data = await response.json();
      if (data) {
        const formattedNotes = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).reverse();
        setNotes(formattedNotes);
      } else {
        setNotes([]);
      }
    } catch (e) {
      console.log("Database Sync Processing Blocked: ", e);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
    const interval = setInterval(fetchNotes, 3500); 
    return () => clearInterval(interval);
  }, [fetchNotes]);

  const addNote = async () => {
    if (!title || !desc) {
      Alert.alert('Fields Required', 'Please add both a note title and clear summary body.');
      return;
    }
    setSyncing(true);
    try {
      await fetch(`${DB_URL}/student_notes.json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: desc.trim(),
          timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          userId: globalUserSession.localId || 'anonymous'
        })
      });
      setTitle('');
      setDesc('');
      fetchNotes();
    } catch (error) {
      Alert.alert('Database Failure', 'Could not store record structure.');
    } finally {
      setSyncing(false);
    }
  };

  const deleteNote = async (id) => {
    try {
      await fetch(`${DB_URL}/student_notes/${id}.json`, { method: 'DELETE' });
      fetchNotes();
    } catch (error) {
      Alert.alert('Database Failure', 'Could not detach record resource.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F4F7FC', padding: 16 }]}>
      <Text style={styles.sectionHeader}>✏️ Author New Memo Node</Text>
      <CustomInput placeholder="Context Title (e.g., Math Homework)" value={title} onChangeText={setTitle} isDark={false} />
      <CustomInput placeholder="Type descriptive log elements here..." value={desc} onChangeText={setDesc} isDark={false} />
      
      {syncing ? <ActivityIndicator size="small" color="#4F46E5" style={{ marginBottom: 20 }} /> : <CustomButton title="Save to Firebase Live DB" onPress={addNote} style={{ marginBottom: 15 }} />}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 }}>
        <Text style={styles.sectionHeader}>📋 Stream Feed Engine</Text>
        <View style={styles.badgeCount}><Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 }}>{notes.length} Sync'd</Text></View>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CustomCard isDark={false}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.noteTitle}>{item.title}</Text>
                <Text style={styles.noteDesc}>{item.description}</Text>
                <Text style={styles.noteTime}>🕒 Synced Today at {item.timestamp}</Text>
              </View>
              <TouchableOpacity onPress={() => deleteNote(item.id)} style={styles.deleteBadge} activeOpacity={0.7}>
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: 'bold' }}>Wipe</Text>
              </TouchableOpacity>
            </View>
          </CustomCard>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No data logs found inside the database cloud node.</Text>}
      />
    </SafeAreaView>
  );
}

// --- SCREEN 5: SETTINGS / ASYNCSTORAGE PERSISTENCE ---
function SettingsScreen() {
  const [username, setUsername] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [favoriteSubject, setFavoriteSubject] = useState('');

  const currentTheme = isDarkMode ? THEME.dark : THEME.light;

  const saveData = async () => {
    try {
      const preferences = { username, isDarkMode, favoriteSubject };
      await AsyncStorage.setItem('student_preferences', JSON.stringify(preferences));
      Alert.alert('State Locked', 'Written local configuration attributes safely.');
    } catch (e) {
      Alert.alert('Error', 'Failed to store environment values.');
    }
  };

  const loadData = async () => {
    try {
      const storedPrefs = await AsyncStorage.getItem('student_preferences');
      if (storedPrefs) {
        const { username, isDarkMode, favoriteSubject } = JSON.parse(storedPrefs);
        setUsername(username || '');
        setIsDarkMode(isDarkMode || false);
        setFavoriteSubject(favoriteSubject || '');
        Alert.alert('State Fetched', 'AsyncStorage states reloaded successfully.');
      } else {
        Alert.alert('Status Info', 'No local preferences payload exists.');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to read data.');
    }
  };

  const clearData = async () => {
    try {
      await AsyncStorage.removeItem('student_preferences');
      setUsername('');
      setIsDarkMode(false);
      setFavoriteSubject('');
      Alert.alert('Purged', 'Local configurations wiped out.');
    } catch (e) {
      Alert.alert('Error', 'Failed to purge data logs.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.background, padding: 20 }]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { color: currentTheme.text }]}>⚙️ Environment Engine Variables</Text>
        
        <CustomCard isDark={isDarkMode}>
          <Text style={[styles.label, { color: currentTheme.text }]}>App User Pseudonym</Text>
          <CustomInput placeholder="Enter student moniker" value={username} onChangeText={setUsername} isDark={isDarkMode} />

          <Text style={[styles.label, { color: currentTheme.text, marginTop: 14 }]}>Core Major Focus Domain</Text>
          <CustomInput placeholder="e.g., Cyber Security" value={favoriteSubject} onChangeText={setFavoriteSubject} isDark={isDarkMode} />

          <View style={styles.toggleRow}>
            <Text style={[styles.label, { color: currentTheme.text, marginBottom: 0 }]}>Visual Dark UI Render Preference</Text>
            <Switch 
              value={isDarkMode} 
              onValueChange={setIsDarkMode} 
              trackColor={{ false: '#CBD5E1', true: '#818CF8' }}
              thumbColor={isDarkMode ? '#4F46E5' : '#F1F5F9'}
            />
          </View>
        </CustomCard>

        <View style={{ marginTop: 20 }}>
          <CustomButton title="Save Preferences" onPress={saveData} style={{ marginBottom: 10 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <CustomButton title="Load Cache" onPress={loadData} type="secondary" style={{ flex: 0.48 }} />
            <CustomButton title="Purge Log" onPress={clearData} type="danger" style={{ flex: 0.48 }} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- SCREEN 6: EXPLORE / EXTERNAL DUAL API INTEGRATION ---
function ExploreScreen({ navigation }) {
  const [weather, setWeather] = useState(null);
  const [products, setProducts] = useState([]);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAllData = useCallback(async () => {
    setErrorMsg(null);
    try {
      const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current_weather=true');
      const data = await response.json();
      if (data && data.current_weather) {
        setWeather({
          city: 'Global Campus Satellite (NY)',
          temp: `${data.current_weather.temperature}°C`,
          condition: `💨 Wind velocity profile metrics: ${data.current_weather.windspeed} km/h`,
        });
      }
    } catch (e) {
      setErrorMsg('API Pipeline 1 Down (Weather Services Offline).');
    } finally {
      setLoadingWeather(false);
    }

    try {
      const response = await fetch('https://dummyjson.com/products?limit=10');
      const data = await response.json();
      if (data && data.products) {
        setProducts(data.products);
      }
    } catch (e) {
      setErrorMsg('API Pipeline 2 Endpoint Parsing Exception.');
    } finally {
      setLoadingProducts(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllData();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F4F7FC', padding: 16 }]}>
      {errorMsg && <Text style={styles.errorBanner}>{errorMsg}</Text>}
      
      <Text style={styles.sectionHeader}>☁️ Live Atmospheric Stream telemetry</Text>
      {loadingWeather ? (
        <ActivityIndicator size="small" color="#4F46E5" style={{ marginVertical: 8 }} />
      ) : weather ? (
        <CustomCard isDark={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#1E293B' }}>{weather.city}</Text>
              <Text style={{ fontSize: 32, fontWeight: '800', color: '#4F46E5', marginVertical: 2 }}>{weather.temp}</Text>
              <Text style={{ color: '#64748B', fontSize: 13, fontWeight: '500' }}>{weather.condition}</Text>
            </View>
            <View style={styles.weatherIconCircle}><Text style={{ fontSize: 26 }}>☀️</Text></View>
          </View>
        </CustomCard>
      ) : <Text style={styles.emptyText}>Data frame corrupted.</Text>}

      <Text style={[styles.sectionHeader, { marginTop: 16 }]}>📦 Verified Campus Inventory Matrix</Text>
      {loadingProducts ? (
        <ActivityIndicator size="large" color="#4F46E5" style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => navigation.navigate('Details', { item })} activeOpacity={0.9}>
              <CustomCard isDark={false}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Image source={{ uri: item.thumbnail }} style={styles.apiImage} />
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={styles.itemTitleText} numberOfLines={1}>{item.title}</Text>
                    <Text style={styles.itemDescText} numberOfLines={2}>{item.description}</Text>
                    <View style={styles.rowInfo}>
                      <Text style={styles.badgeText}>⭐️ {item.rating}</Text>
                      <Text style={styles.priceText}>${item.price} USD</Text>
                    </View>
                  </View>
                </View>
              </CustomCard>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No data received from endpoint.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

// --- SCREEN 7: DETAILS SCREEN VIEW ---
function DetailsScreen({ route, navigation }) {
  const { item } = route.params;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FFFFFF', padding: 20 }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: item.thumbnail }} style={styles.detailHeroImage} />
        <Text style={styles.detailTitle}>{item.title}</Text>
        
        <View style={{ flexDirection: 'row', marginVertical: 14 }}>
          <View style={[styles.tag, { backgroundColor: '#EEF2F6' }]}><Text style={{ color: '#1E293B', fontWeight: '700', fontSize: 13 }}>⭐ Rating: {item.rating}</Text></View>
          <View style={[styles.tag, { backgroundColor: '#E0F2FE', marginLeft: 10 }]}><Text style={{ color: '#0369A1', fontWeight: '700', fontSize: 13 }}>🏷️ Brand: {item.brand || 'Generic Log'}</Text></View>
        </View>

        <Text style={styles.detailLabel}>Asset Log Summary</Text>
        <Text style={styles.detailBody}>{item.description}</Text>

        <Text style={styles.detailLabel}>Financial Evaluation</Text>
        <Text style={styles.detailPrice}>${item.price} USD</Text>

        <CustomButton title="← Return to Discovery Stream" onPress={() => navigation.goBack()} style={{ marginTop: 25 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// --- NAVIGATION LAYERS ---
function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{
      tabBarActiveTintColor: '#4F46E5',
      tabBarInactiveTintColor: '#94A3B8',
      tabBarStyle: { height: 65, paddingBottom: 10, paddingTop: 10, backgroundColor: '#FFFFFF', borderTopColor: '#E2E8F0' },
      headerStyle: { backgroundColor: '#4F46E5', shadowColor: 'transparent', elevation: 0 },
      headerTintColor: '#FFFFFF',
      headerTitleStyle: { fontWeight: '800', fontSize: 18 }
    }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Hub Portal', tabBarLabel: 'Hub' }} />
      <Tab.Screen name="Notes" component={NotesScreen} options={{ title: 'Cloud Data Notes', tabBarLabel: 'Memos' }} />
      <Tab.Screen name="Explore" component={ExploreScreen} options={{ title: 'Live Feeds', tabBarLabel: 'Explore' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Preferences', tabBarLabel: 'Engine' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" />
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Details" component={DetailsScreen} options={{ headerShown: true, headerTitle: 'Technical Blueprint Profile', headerTintColor: '#1E293B', headerStyle: {backgroundColor: '#F4F7FC'} }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// --- MODERN SYSTEM DESIGN STYLESHEET ---
const styles = StyleSheet.create({
  container: { flex: 1 },
  brandContainer: { alignItems: 'center', marginBottom: 35 },
  brandIcon: { width: 70, height: 70, borderRadius: 22, backgroundColor: '#EEF2F6', justifyContent: 'center', alignItems: 'center', marginBottom: 15, elevation: 1 },
  authTitle: { fontSize: 28, fontWeight: '900', color: '#1E293B', letterSpacing: -0.5 },
  authSubtitle: { fontSize: 14, color: '#64748B', marginTop: 4, fontWeight: '500', textAlign: 'center' },
  input: { height: 52, borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 15, marginBottom: 14, fontWeight: '500' },
  btn: { height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 5, elevation: 3 },
  btnPrimary: { backgroundColor: '#4F46E5' },
  btnSecondary: { backgroundColor: '#0EA5E9', shadowColor: '#0EA5E9' },
  btnDanger: { backgroundColor: '#EF4444', shadowColor: '#EF4444' },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  card: { padding: 18, borderRadius: 16, borderWidth: 1, marginBottom: 14, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  header: { marginBottom: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  welcomeText: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
  emailBadge: { backgroundColor: '#EEF2F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  emailText: { fontSize: 13, color: '#4F46E5', fontWeight: '700' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 6 },
  cardBody: { fontSize: 14, color: '#475569', lineHeight: 22, fontWeight: '400' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12 },
  bullet: { fontSize: 13, color: '#475569', marginLeft: 4, marginVertical: 4 },
  sectionHeader: { fontSize: 13, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 1.2 },
  badgeCount: { backgroundColor: '#6366F1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  noteTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  noteDesc: { fontSize: 14, color: '#475569', marginTop: 4, lineHeight: 18 },
  noteTime: { fontSize: 11, color: '#94A3B8', marginTop: 8, fontWeight: '600' },
  deleteBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: '#FCA5A5' },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginVertical: 30, fontSize: 14, fontWeight: '500' },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 6, letterSpacing: -0.2 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  errorBanner: { backgroundColor: '#FEE2E2', color: '#B91C1C', padding: 12, borderRadius: 10, marginBottom: 14, textAlign: 'center', fontWeight: '600', fontSize: 13 },
  weatherIconCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#FEF08A', justifyContent: 'center', alignItems: 'center' },
  apiImage: { width: 64, height: 64, borderRadius: 12, backgroundColor: '#E2E8F0' },
  itemTitleText: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  itemDescText: { fontSize: 13, color: '#64748B', marginTop: 2, lineHeight: 16 },
  rowInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#D97706', backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  priceText: { fontSize: 13, color: '#15803D', fontWeight: '700' },
  detailHeroImage: { width: '100%', height: 230, borderRadius: 16, backgroundColor: '#F1F5F9' },
  detailTitle: { fontSize: 24, fontWeight: '900', color: '#1E293B', marginTop: 16, letterSpacing: -0.5 },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  detailLabel: { fontSize: 15, fontWeight: '800', color: '#1E293B', marginTop: 18, marginBottom: 6 },
  detailBody: { fontSize: 15, color: '#475569', lineHeight: 24 },
  detailPrice: { fontSize: 26, color: '#16A34A', fontWeight: '900', marginTop: 4 }
});