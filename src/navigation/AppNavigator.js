
// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';

// import SplashScreen from '../screens/SplashScreen';
// import OnboardingScreen from '../screens/OnboardingScreen';
// import LocationScreen from '../screens/LocationScreen';
// import HomeScreen from '../screens/HomeScreen';
// import RestaurantsScreen from '../screens/RestaurantsScreen';
// import OffersScreen from '../screens/OffersScreen';
// import RestaurantDetailsScreen from '../screens/RestaurantDetailsScreen';
// import RestaurantInfoScreen from '../screens/RestaurantInfoScreen';
// import FoodDetailsScreen from '../screens/FoodDetailsScreen';
// import CartScreen from '../screens/CartScreen';
// import CheckoutScreen from '../screens/CheckoutScreen';
// import OrderTrackingScreen from '../screens/OrderTrackingScreen';
// import NotificationsScreen from '../screens/NotificationsScreen';
// import MyOrdersScreen from '../screens/MyOrdersScreen';
// import FavoritesScreen from '../screens/FavoritesScreen';
// import ManualAddressScreen from '../screens/ManualAddressScreen';
// import AddressConfirmationScreen from '../screens/AddressConfirmationScreen';
// import ManageAddressesScreen from '../screens/ManageAddressesScreen';
// import MapLocationPickerScreen from '../screens/MapLocationPickerScreen';
// import OrderUpdateDetailsScreen from '../screens/OrderUpdateDetailsScreen';
// import PaymentNotificationDetailsScreen from '../screens/PaymentNotificationDetailsScreen';
// import WelcomeScreen from '../screens/WelcomeScreen';
// import LoginScreen from '../screens/LoginScreen';
// import SignupScreen from '../screens/SignupScreen';
// import RememberMeScreen from '../screens/RememberMeScreen';

// const Stack = createNativeStackNavigator();

// export default function AppNavigator() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator
//         initialRouteName="Splash"
//         screenOptions={{
//           headerShown: false,
//           animation: 'fade',
//           gestureEnabled: true,
//         }}
//       >
//         <Stack.Screen name="Splash" component={SplashScreen} />
//         <Stack.Screen name="Onboarding" component={OnboardingScreen} />
//         <Stack.Screen name="Location" component={LocationScreen} />
//         <Stack.Screen name="ManualAddress" component={ManualAddressScreen} />

//         <Stack.Screen name="Welcome" component={WelcomeScreen} />
//         <Stack.Screen name="Login" component={LoginScreen} />
//         <Stack.Screen name="Signup" component={SignupScreen} />
//         <Stack.Screen name="RememberMe" component={RememberMeScreen} />

//         <Stack.Screen
//           name="OrderUpdateDetails"
//           component={OrderUpdateDetailsScreen}
//         />
//         <Stack.Screen
//           name="AddressConfirmation"
//           component={AddressConfirmationScreen}
//         />
//         <Stack.Screen
//           name="ManageAddresses"
//           component={ManageAddressesScreen}
//         />
//         <Stack.Screen
//           name="PaymentNotificationDetails"
//           component={PaymentNotificationDetailsScreen}
//         />
//         <Stack.Screen
//           name="MapLocationPicker"
//           component={MapLocationPickerScreen}
//         />

//         {/* Restaurant and food screens */}
//         <Stack.Screen name="Home" component={HomeScreen} />
//         <Stack.Screen name="Restaurants" component={RestaurantsScreen} />
//         <Stack.Screen name="Offers" component={OffersScreen} />

//         <Stack.Screen
//           name="RestaurantDetails"
//           component={RestaurantDetailsScreen}
//         />
//         <Stack.Screen
//           name="RestaurantInfo"
//           component={RestaurantInfoScreen}
//           options={{ animation: 'slide_from_right' }}
//         />
//         <Stack.Screen
//           name="FoodDetails"
//           component={FoodDetailsScreen}
//           options={{ animation: 'slide_from_right' }}
//         />

//         {/* Shopping and order screens */}
//         <Stack.Screen name="Cart" component={CartScreen} />
//         <Stack.Screen name="Checkout" component={CheckoutScreen} />
//         <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
//         <Stack.Screen name="Notifications" component={NotificationsScreen} />
//         <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
//         <Stack.Screen name="Favorites" component={FavoritesScreen} />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }


import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LocationScreen from '../screens/LocationScreen';
import HomeScreen from '../screens/HomeScreen';
import RestaurantsScreen from '../screens/RestaurantsScreen';
import OffersScreen from '../screens/OffersScreen';
import RestaurantDetailsScreen from '../screens/RestaurantDetailsScreen';
import RestaurantInfoScreen from '../screens/RestaurantInfoScreen';
import FoodDetailsScreen from '../screens/FoodDetailsScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrderTrackingScreen from '../screens/OrderTrackingScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import ManualAddressScreen from '../screens/ManualAddressScreen';
import AddressConfirmationScreen from '../screens/AddressConfirmationScreen';
import ManageAddressesScreen from '../screens/ManageAddressesScreen';
import MapLocationPickerScreen from '../screens/MapLocationPickerScreen';
import OrderUpdateDetailsScreen from '../screens/OrderUpdateDetailsScreen';
import PaymentNotificationDetailsScreen from '../screens/PaymentNotificationDetailsScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import RememberMeScreen from '../screens/RememberMeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import LanguageSecurityScreen from '../screens/LanguageSecurityScreen';
import LegalPrivacyScreen from '../screens/LegalPrivacyScreen';
import HelpCenterScreen from '../screens/HelpCenterScreen';
import NotificationPreferencesScreen from '../screens/NotificationPreferencesScreen';
import YuduMembershipScreen from "../screens/YuduMembershipScreen";
import TrackRequestsScreen from "../screens/TrackRequestsScreen";
import RaiseComplaintScreen from "../screens/RaiseComplaintScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Location" component={LocationScreen} />
        <Stack.Screen name="ManualAddress" component={ManualAddressScreen} />

        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="RememberMe" component={RememberMeScreen} />

        <Stack.Screen
          name="OrderUpdateDetails"
          component={OrderUpdateDetailsScreen}
        />
        <Stack.Screen
          name="AddressConfirmation"
          component={AddressConfirmationScreen}
        />
        <Stack.Screen
          name="ManageAddresses"
          component={ManageAddressesScreen}
        />
        <Stack.Screen
          name="PaymentNotificationDetails"
          component={PaymentNotificationDetailsScreen}
        />
        <Stack.Screen
          name="MapLocationPicker"
          component={MapLocationPickerScreen}
        />

        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Restaurants" component={RestaurantsScreen} />
        <Stack.Screen name="Offers" component={OffersScreen} />

        {/* <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="LanguageSecurity" component={LanguageSecurityScreen} />
        <Stack.Screen name="LegalPrivacy" component={LegalPrivacyScreen} />
        <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
        <Stack.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} /> */}

        <Stack.Screen
          name="RestaurantDetails"
          component={RestaurantDetailsScreen}
        />
        <Stack.Screen
          name="RestaurantInfo"
          component={RestaurantInfoScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="FoodDetails"
          component={FoodDetailsScreen}
          options={{ animation: 'slide_from_right' }}
        />


        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="LanguageSecurity" component={LanguageSecurityScreen} />
        <Stack.Screen name="LegalPrivacy" component={LegalPrivacyScreen} />
        <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
        <Stack.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} />

        <Stack.Screen
          name="YuduMembership"
          component={YuduMembershipScreen}
        />

        <Stack.Screen
          name="TrackRequests"
          component={TrackRequestsScreen}
        />

        <Stack.Screen
          name="RaiseComplaint"
          component={RaiseComplaintScreen}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
