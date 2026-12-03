import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-notifications';

import { useAuthStore } from './store/authStore';
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';
import ForgotPasswordScreen from './screens/auth/ForgotPasswordScreen';

// Dashboard Screens
import HomeScreen from './screens/dashboard/HomeScreen';
import ProfileScreen from './screens/dashboard/ProfileScreen';
import SettingsScreen from './screens/dashboard/SettingsScreen';

// Citizen Screens
import CrimeReportScreen from './screens/citizen/CrimeReportScreen';
import TrafficReportScreen from './screens/citizen/TrafficReportScreen';
import MissingPersonScreen from './screens/citizen/MissingPersonScreen';
import NominationScreen from './screens/citizen/NominationScreen';

// HR Screens
import LeaveRequestScreen from './screens/hr/LeaveRequestScreen';
import PayrollScreen from './screens/hr/PayrollScreen';
import EmployeeListScreen from './screens/hr/EmployeeListScreen';

// Detective Screens
import CaseListScreen from './screens/detective/CaseListScreen';
import CaseDetailScreen from './screens/detective/CaseDetailScreen';
import EvidenceScreen from './screens/detective/EvidenceScreen';

// Admin Screens
import UserManagementScreen from './screens/admin/UserManagementScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Auth Stack - Login, Register, Password Reset
 */
const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animationEnabled: true,
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

/**
 * Main App Tab Navigator - Bottom tabs for main features
 */
const MainAppTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: true,
      headerStyle: { backgroundColor: '#0f172a' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' },
      tabBarActiveTintColor: '#0f172a',
      tabBarInactiveTintColor: '#94a3b8',
      tabBarStyle: {
        backgroundColor: '#ffffff',
        borderTopColor: '#e2e8f0',
        borderTopWidth: 1,
        paddingBottom: 5,
        height: 65,
      },
      tabBarIcon: ({ color, size }) => {
        const icons = {
          Home: 'home',
          Forms: 'clipboard-list',
          Cases: 'briefcase',
          HR: 'briefcase-account',
          Admin: 'account-cog',
          Profile: 'account-circle',
        };
        return <Icon name={icons[route.name] || 'circle'} size={size} color={color} />;
      },
      tabBarLabelStyle: { fontSize: 12 },
    })}
  >
    <Tab.Screen 
      name="Home" 
      component={HomeScreen}
      options={{ title: 'Home' }}
    />
    <Tab.Screen 
      name="Forms" 
      component={FormStackNavigator}
      options={{ 
        title: 'Forms',
        headerShown: false,
      }}
    />
    <Tab.Screen 
      name="Cases" 
      component={DetectiveStackNavigator}
      options={{ 
        title: 'Cases',
        headerShown: false,
      }}
    />
    <Tab.Screen 
      name="HR" 
      component={HRStackNavigator}
      options={{ 
        title: 'HR',
        headerShown: false,
      }}
    />
    <Tab.Screen 
      name="Admin" 
      component={AdminStackNavigator}
      options={{ 
        title: 'Admin',
        headerShown: false,
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileScreen}
      options={{ title: 'Profile' }}
    />
  </Tab.Navigator>
);

/**
 * Form Stack - Crime Report, Traffic, Missing Person, Nomination
 */
const FormStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#0f172a' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' },
    }}
  >
    <Stack.Screen 
      name="FormsHome" 
      component={FormHomeScreen} 
      options={{ title: 'Forms' }}
    />
    <Stack.Screen 
      name="CrimeReport" 
      component={CrimeReportScreen} 
      options={{ title: 'Crime Report' }}
    />
    <Stack.Screen 
      name="TrafficReport" 
      component={TrafficReportScreen} 
      options={{ title: 'Traffic Report' }}
    />
    <Stack.Screen 
      name="MissingPerson" 
      component={MissingPersonScreen} 
      options={{ title: 'Missing Person' }}
    />
    <Stack.Screen 
      name="Nomination" 
      component={NominationScreen} 
      options={{ title: 'Officer Nomination' }}
    />
  </Stack.Navigator>
);

/**
 * Detective Stack
 */
const DetectiveStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#0f172a' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' },
    }}
  >
    <Stack.Screen 
      name="CaseList" 
      component={CaseListScreen} 
      options={{ title: 'Cases' }}
    />
    <Stack.Screen 
      name="CaseDetail" 
      component={CaseDetailScreen} 
      options={{ title: 'Case Details' }}
    />
    <Stack.Screen 
      name="Evidence" 
      component={EvidenceScreen} 
      options={{ title: 'Evidence' }}
    />
  </Stack.Navigator>
);

/**
 * HR Stack
 */
const HRStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#0f172a' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' },
    }}
  >
    <Stack.Screen 
      name="LeaveRequest" 
      component={LeaveRequestScreen} 
      options={{ title: 'Leave Request' }}
    />
    <Stack.Screen 
      name="Payroll" 
      component={PayrollScreen} 
      options={{ title: 'Payroll' }}
    />
    <Stack.Screen 
      name="EmployeeList" 
      component={EmployeeListScreen} 
      options={{ title: 'Employees' }}
    />
  </Stack.Navigator>
);

/**
 * Admin Stack
 */
const AdminStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#0f172a' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' },
    }}
  >
    <Stack.Screen 
      name="UserManagement" 
      component={UserManagementScreen} 
      options={{ title: 'User Management' }}
    />
  </Stack.Navigator>
);

/**
 * Form Home Screen - Menu for all forms
 */
const FormHomeScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  
  const forms = [
    { name: 'Crime Report', icon: 'alert-box', route: 'CrimeReport', role: ['CITIZEN', 'DETECTIVE'] },
    { name: 'Traffic Report', icon: 'car-alert', route: 'TrafficReport', role: ['CITIZEN', 'TRAFFIC'] },
    { name: 'Missing Person', icon: 'magnify', route: 'MissingPerson', role: ['CITIZEN'] },
    { name: 'Officer Nomination', icon: 'star', route: 'Nomination', role: ['CITIZEN'] },
  ];

  return (
    <View style={styles.container}>
      {forms.map((form) => (
        <TouchableOpacity
          key={form.route}
          style={styles.formCard}
          onPress={() => navigation.navigate(form.route)}
        >
          <Icon name={form.icon} size={40} color="#0f172a" />
          <Text style={styles.formName}>{form.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

/**
 * Main App Component
 */
export default function App() {
  const { isAuthenticated, restoreToken, isLoading } = useAuthStore();

  useEffect(() => {
    // Restore user token on app launch
    restoreToken();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  return (
    <Toast ref={(ref) => Toast.setRef(ref)}>
      <NavigationContainer>
        {isAuthenticated ? <MainAppTabs /> : <AuthStack />}
      </NavigationContainer>
    </Toast>
  );
}

const styles = {
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  formName: {
    marginLeft: 16,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
};
