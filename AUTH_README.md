# React Native JWT Authentication System

## 🔐 Secure Login with JWT + Token Storage

This React Native app implements a complete JWT-based authentication system with secure token storage using `react-native-encrypted-storage`.

## ✨ Features Implemented

### ✅ **Complete Authentication Flow**
- 🔑 **Secure Login Form** with email/password validation
- 🔒 **JWT Token Storage** using encrypted storage
- 🚪 **Auto-login** functionality on app startup
- 🔓 **Logout** with secure token cleanup
- 🛡️ **Protected Routes** that block unauthorized access
- 🎨 **Beautiful UI** with modern design

## 📱 Demo Credentials

Use these test credentials to login:
- **Email**: `eve.holt@reqres.in`
- **Password**: `cityslicka`

*These credentials work with the reqres.in fake API for demonstration purposes.*

## 🏗️ Architecture

### **Authentication Context (`/src/auth/AuthContext.tsx`)**
- Manages global authentication state
- Handles secure token storage/retrieval
- Provides login/logout functionality
- Implements auto-login on app startup
- JWT token validation

### **Login Screen (`/src/auth/LoginScreen.tsx`)**
- Modern, responsive login form
- Form validation and error handling
- Integration with reqres.in API
- Loading states and user feedback
- Test credentials helper button

### **Protected Routes (`/src/auth/ProtectedRoute.tsx`)**
- Blocks access to protected screens without valid JWT
- Shows loading spinner during authentication check
- Automatically redirects to login when unauthenticated

### **Enhanced Home Screen (`/src/news/ui/screens/home/index.tsx`)**
- User profile header with avatar and info
- Secure logout functionality with confirmation
- News feed with API caching
- Beautiful UI with user context integration

## 🔧 Technical Implementation

### **Secure Token Storage**
```typescript
// Using react-native-encrypted-storage for maximum security
await EncryptedStorage.setItem('jwt_token', token);
await EncryptedStorage.setItem('user_data', JSON.stringify(user));
```

### **Auto-login Flow**
```typescript
// Check for existing token on app startup
const checkAuthStatus = async () => {
  const storedAuthData = await getStoredAuthData();
  if (storedAuthData) {
    // Validate token and restore session
    validateAndRestoreSession(storedAuthData);
  }
};
```

### **Protected Route Implementation**
```typescript
// Block access without valid authentication
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (!isAuthenticated) {
    return <LoginScreen />;
  }
  
  return children;
};
```

## 📦 Dependencies

- `react-native-encrypted-storage`: Secure token storage
- `@react-navigation/native`: Navigation framework
- `@react-navigation/native-stack`: Stack navigator
- `react-native-screens`: Native screen management
- `react-native-safe-area-context`: Safe area handling

## 🚀 How to Run

1. **Install Dependencies**:
   ```bash
   npm install react-native-encrypted-storage @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context
   ```

2. **Android Setup**:
   ```bash
   export ANDROID_HOME=/path/to/android/sdk
   export JAVA_HOME=/path/to/java17
   npm run android
   ```

3. **iOS Setup** (if needed):
   ```bash
   cd ios && pod install && cd ..
   npm run ios
   ```

## 🔒 Security Features

### **Encrypted Storage**
- All sensitive data encrypted at rest
- Platform-specific secure storage (Keychain/Keystore)
- Automatic data protection

### **Token Validation**
- JWT tokens validated on each app startup
- Expired tokens automatically cleared
- API calls to verify token validity

### **Secure Logout**
- Complete token cleanup from encrypted storage
- Global state reset
- Automatic redirect to login screen

## 📱 User Experience

### **Login Flow**
1. User opens app
2. If no valid token → Login screen shows
3. User enters credentials (or uses test credentials)
4. JWT token received and stored securely
5. Redirected to protected home screen

### **Auto-login Flow**
1. User opens app
2. Check encrypted storage for existing token
3. Validate token with API
4. If valid → Auto-login to home screen
5. If invalid → Clear storage and show login

### **Logout Flow**
1. User taps logout button
2. Confirmation dialog appears
3. Token cleared from encrypted storage
4. Global auth state reset
5. Redirected to login screen

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface
- **Loading States**: Smooth transitions with activity indicators
- **Error Handling**: User-friendly error messages
- **Form Validation**: Real-time input validation
- **Responsive Layout**: Works on all screen sizes
- **Accessibility**: Screen reader friendly

## 🧪 Testing

### **Test Login**:
1. Launch app
2. See login screen
3. Tap "Fill Test Credentials" button
4. Tap "Sign In"
5. Should login successfully and show home screen

### **Test Auto-login**:
1. Login successfully
2. Close app completely
3. Reopen app
4. Should automatically go to home screen (no login required)

### **Test Logout**:
1. From home screen, tap "Logout" button
2. Confirm logout in dialog
3. Should return to login screen
4. Restart app - should show login screen (not auto-login)

## 🔍 Code Structure

```
src/
├── auth/
│   ├── AuthContext.tsx      # Global auth state management
│   ├── LoginScreen.tsx      # Login form UI
│   └── ProtectedRoute.tsx   # Route protection wrapper
├── news/
│   └── ui/screens/home/
│       └── index.tsx        # Protected home screen with logout
└── App.tsx                  # Main app with AuthProvider
```

## 🎯 Key Concepts Demonstrated

✅ **Secure Token Storage** - Using encrypted storage for JWT tokens
✅ **Authentication Flow** - Complete login/logout cycle
✅ **Conditional Navigation** - Route protection based on auth state
✅ **Protected Screens** - Blocking unauthorized access
✅ **Auto-login** - Seamless user experience with token persistence
✅ **API Integration** - Real authentication with reqres.in
✅ **Error Handling** - Graceful error management
✅ **Loading States** - Professional UX with activity indicators
✅ **Form Validation** - Input validation and user feedback
✅ **Modern UI Design** - Clean, responsive interface

## 🏆 Production Ready Features

This implementation includes all the features needed for a production React Native app with JWT authentication:

- Secure token storage with encryption
- Robust error handling and validation
- Professional UI/UX design
- Complete authentication flow
- Auto-login functionality
- Protected route system
- Logout with cleanup
- TypeScript support
- Responsive design
- Accessibility features

The authentication system is fully functional and ready to be integrated into any React Native application requiring secure user authentication.