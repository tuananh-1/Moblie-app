# M-Hike Application - Project Documentation

## 📋 Tổng Quan Dự Án

Dự án **M-Hike** bao gồm 2 implementations song song:
1. **Native Android App** (Java) - `/hiking/app/`
2. **E-G Cross-Platform App** (React Native/Expo) - `/hiking/E-G/`

Cả 2 app đều thực hiện các chức năng quản lý hiking trips theo yêu cầu của COMP1786 coursework.

---

## 🏗️ Kiến Trúc Tổng Thể

```
📁 hiking/
├── 📱 app/ (Native Android - Java)
│   ├── src/main/java/com/example/mhike/
│   │   ├── MainActivity.java
│   │   ├── AddHikeActivity.java
│   │   ├── EditHikeActivity.java
│   │   ├── ViewHikeActivity.java
│   │   ├── SearchActivity.java
│   │   └── database/
│   │       └── DatabaseHelper.java (SQLite)
│   └── res/ (layouts, drawables, values)
│
└── 🌐 E-G/ (Cross-Platform - React Native)
    ├── App.js (Navigation setup)
    ├── screens/
    │   ├── HomeScreen.js
    │   ├── AddRecordScreen.js
    │   ├── EditRecordScreen.js
    │   └── ViewRecordScreen.js
    ├── database/
    │   └── Database.js (SQLite wrapper)
    └── components/
        └── RecordItem.js
```

---

## 🔄 Luồng Hoạt Động Chi Tiết

### 1️⃣ NATIVE ANDROID APP (Java)

#### **A. Khởi Động Ứng Dụng**

```
User launches app
        ↓
MainActivity.onCreate()
        ↓
DatabaseHelper.getInstance()
        ↓
onCreate() → createTables()
        ↓
[hikes table] + [observations table] created
        ↓
loadHikes() → getAllHikes()
        ↓
RecyclerView displays list
```

**File liên quan:**
- `MainActivity.java` - Activity chính, hiển thị danh sách hikes
- `DatabaseHelper.java` - Quản lý SQLite database
- `HikeAdapter.java` - RecyclerView adapter

**Database Schema:**
```sql
-- Table: hikes
CREATE TABLE hikes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    parking_available INTEGER DEFAULT 0,
    length REAL,
    difficulty TEXT,
    description TEXT,
    weather_condition TEXT,
    terrain_type TEXT,
    latitude REAL,
    longitude REAL,
    photo_uri TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: observations
CREATE TABLE observations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hike_id INTEGER NOT NULL,
    observation TEXT NOT NULL,
    time TEXT,
    additional_comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hike_id) REFERENCES hikes(id) ON DELETE CASCADE
);
```

---

#### **B. Thêm Hike Mới (Feature A)**

```
User clicks FAB (+)
        ↓
Intent → AddHikeActivity
        ↓
User fills form:
  - Name (required)
  - Location (required)
  - Date (DatePicker)
  - Parking (Switch)
  - Length (number)
  - Difficulty (Spinner: Easy/Medium/Hard)
  - Description (optional)
  - Weather (optional)
  - Terrain (optional)
        ↓
User clicks "Capture GPS"
        ↓
requestLocationPermissions()
        ↓
FusedLocationProviderClient.getLastLocation()
        ↓
latitude + longitude saved
        ↓
User clicks "Add Photo"
        ↓
Camera or Gallery Intent
        ↓
photo_uri saved
        ↓
User clicks "Save"
        ↓
validateForm()
        ↓
[If valid] → showConfirmDialog()
        ↓
User confirms
        ↓
DatabaseHelper.addHike(hikeData)
        ↓
INSERT INTO hikes VALUES (...)
        ↓
finish() → back to MainActivity
        ↓
MainActivity.onResume() → loadHikes()
```

**File liên quan:**
- `AddHikeActivity.java` - Form thêm hike
- Location: `FusedLocationProviderClient`
- Camera: `Intent.ACTION_IMAGE_CAPTURE`

---

#### **C. Xem Chi Tiết Hike (Feature B)**

```
User clicks hike item
        ↓
Intent.putExtra("HIKE_ID", hikeId)
        ↓
ViewHikeActivity.onCreate()
        ↓
getIntent().getIntExtra("HIKE_ID")
        ↓
DatabaseHelper.getHikeById(id)
        ↓
SELECT * FROM hikes WHERE id = ?
        ↓
Display hike details:
  - Name, Location, Date
  - Length, Difficulty, Parking
  - Description, Weather, Terrain
  - GPS (show on Google Maps button)
  - Photo (ImageView)
        ↓
Load observations:
DatabaseHelper.getObservationsByHikeId(id)
        ↓
RecyclerView displays observations list
```

**File liên quan:**
- `ViewHikeActivity.java`
- `ObservationAdapter.java`

---

#### **D. Thêm Observation (Feature C)**

```
[In ViewHikeActivity]
User clicks "Add Observation"
        ↓
showAddObservationDialog()
        ↓
AlertDialog with form:
  - Observation text (EditText)
  - Time (EditText)
  - Comments (EditText)
        ↓
User clicks "Save"
        ↓
DatabaseHelper.addObservation(hikeId, data)
        ↓
INSERT INTO observations VALUES (...)
        ↓
loadObservations() → refresh list
```

---

#### **E. Tìm Kiếm (Feature D)**

```
User clicks Search icon
        ↓
Intent → SearchActivity
        ↓
User enters search term
        ↓
searchHikes(term)
        ↓
DatabaseHelper.searchHikes(term)
        ↓
SELECT * FROM hikes 
WHERE name LIKE '%term%' 
   OR location LIKE '%term%'
        ↓
Display results in RecyclerView
        ↓
[Advanced Search]
User clicks "Advanced"
        ↓
showAdvancedSearchDialog()
        ↓
Filter by:
  - Name
  - Location
  - Length range
  - Date range
        ↓
DatabaseHelper.advancedSearch(filters)
        ↓
Complex SQL with WHERE clauses
```

**File liên quan:**
- `SearchActivity.java`
- `DatabaseHelper.searchHikes()`
- `DatabaseHelper.advancedSearch()`

---

#### **F. Chỉnh Sửa Hike (Feature B)**

```
[In ViewHikeActivity]
User clicks Edit icon
        ↓
Intent → EditHikeActivity
        ↓
Intent.putExtra("HIKE_ID", hikeId)
        ↓
EditHikeActivity.onCreate()
        ↓
DatabaseHelper.getHikeById(id)
        ↓
Populate form with existing data
        ↓
User modifies fields
        ↓
User clicks "Save Changes"
        ↓
validateForm()
        ↓
[If valid] → showConfirmDialog()
        ↓
DatabaseHelper.updateHike(id, data)
        ↓
UPDATE hikes SET ... WHERE id = ?
        ↓
finish() → back to ViewHikeActivity
```

**File liên quan:**
- `EditHikeActivity.java`

---

#### **G. Xóa Hike (Feature B)**

```
[In ViewHikeActivity]
User clicks Delete icon
        ↓
showDeleteConfirmDialog()
        ↓
User confirms
        ↓
DatabaseHelper.deleteHike(id)
        ↓
DELETE FROM hikes WHERE id = ?
  [CASCADE] → DELETE FROM observations WHERE hike_id = ?
        ↓
finish() → back to MainActivity
        ↓
Toast: "Hike deleted"
```

---

### 2️⃣ E-G CROSS-PLATFORM APP (React Native)

#### **A. Khởi Động Ứng Dụng**

```
App launched
        ↓
App.js renders
        ↓
<NavigationContainer>
  <Stack.Navigator>
    - HomeScreen (initial)
    - AddRecordScreen
    - EditRecordScreen
    - ViewRecordScreen
        ↓
HomeScreen.useEffect()
        ↓
database.init()
        ↓
[Platform.OS === 'web']
  → this.webData = [] (in-memory)
[Platform.OS !== 'web']
  → SQLite.openDatabaseAsync('mhike.db')
        ↓
database.createTables()
        ↓
CREATE TABLE IF NOT EXISTS hikes (...)
CREATE TABLE IF NOT EXISTS observations (...)
        ↓
database.insertSampleHikes()
        ↓
[If empty] → INSERT 3 sample hikes
        ↓
HomeScreen: loadRecords()
        ↓
database.getAllHikes()
        ↓
[Web] → return this.webData
[Native] → db.getAllAsync('SELECT * FROM hikes')
        ↓
FlatList displays hikes
```

**File liên quan:**
- `App.js` - Navigation setup với React Navigation
- `HomeScreen.js` - Màn hình danh sách
- `database/Database.js` - SQLite wrapper với web fallback
- `components/RecordItem.js` - List item component

**Tech Stack:**
- **UI**: `react-native-paper` (Material Design)
- **Navigation**: `@react-navigation/native` + `@react-navigation/stack`
- **Database**: `expo-sqlite` (native) / in-memory array (web)
- **Location**: `expo-location`
- **Camera**: `expo-image-picker`

---

#### **B. Thêm Hike Mới (Feature A)**

```
User clicks "+" FAB
        ↓
navigation.navigate('AddRecord')
        ↓
AddRecordScreen.js renders
        ↓
State initialization:
  - title: ''
  - locationText: ''
  - date: new Date().toISOString()
  - parkingAvailable: true
  - length: ''
  - difficulty: 'Easy'
  - description: ''
  - weatherCondition: ''
  - terrainType: ''
  - gpsLocation: null
  - photoUri: null
        ↓
User fills form (TextInput + Buttons)
        ↓
[Get GPS Location]
User clicks "Capture GPS Location"
        ↓
getCurrentLocation()
        ↓
Location.hasServicesEnabledAsync()
        ↓
Location.requestForegroundPermissionsAsync()
        ↓
Location.getLastKnownPositionAsync() (fallback)
        ↓
Location.getCurrentPositionAsync({
  accuracy: Location.Accuracy.Balanced,
  timeout: 20000
})
        ↓
setGpsLocation({ latitude, longitude, accuracy })
        ↓
Display: "20.982861, 105.696060 (±100m)"
        ↓
[Add Photo]
User clicks "Add Photo"
        ↓
pickImage()
        ↓
Alert.alert → Camera or Gallery
        ↓
[Camera]:
  ImagePicker.requestCameraPermissionsAsync()
  ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8
  })
[Gallery]:
  ImagePicker.requestMediaLibraryPermissionsAsync()
  ImagePicker.launchImageLibraryAsync(...)
        ↓
setPhotoUri(result.assets[0].uri)
        ↓
Image preview displayed
        ↓
[Save Hike]
User clicks "Save Record"
        ↓
handleSavePress()
        ↓
validateForm()
  - Check name not empty
  - Check location not empty
  - Check length is valid number
        ↓
[If valid] → setShowConfirmation(true)
        ↓
Modal appears with review:
  📋 Basic Information
    - Name: "Snowdon Summit Trail"
    - Location: "Snowdonia, Wales"
    - Date: "2025-10-20"
    - Length: "14.5 km"
    - Difficulty: "Hard"
    - Parking: "✅ Yes"
  📝 Additional Details
    - Description: "..."
    - Weather: "Sunny"
    - Terrain: "Mountain"
  📍 Location & Media
    - GPS: "20.982861, 105.696060 (±100m)"
    - Photo: "📷 Attached"
        ↓
User clicks "💾 Confirm & Save"
        ↓
saveRecord()
        ↓
const hikeData = {
  name: title.trim(),
  location: locationText.trim(),
  date: date,
  parking_available: parkingAvailable ? 1 : 0,
  length: parseFloat(length),
  difficulty: difficulty,
  description: description.trim(),
  weather_condition: weatherCondition.trim(),
  terrain_type: terrainType.trim(),
  latitude: gpsLocation?.latitude || null,
  longitude: gpsLocation?.longitude || null,
  photo_uri: photoUri || null
}
        ↓
database.addHike(hikeData)
        ↓
[Web]:
  hikeData.id = Date.now()
  hikeData.created_at = new Date().toISOString()
  this.webData.push(hikeData)
[Native]:
  db.runAsync(
    `INSERT INTO hikes (name, location, ...) VALUES (?, ?, ...)`,
    [name, location, ...]
  )
        ↓
Snackbar: "Hike saved successfully"
        ↓
setTimeout(() => navigation.goBack(), 1000)
        ↓
HomeScreen.useEffect() triggers
        ↓
loadRecords() → refresh list
```

**File liên quan:**
- `screens/AddRecordScreen.js` (665 lines)
- Key functions:
  - `getCurrentLocation()` - GPS capture
  - `pickImage()` - Camera/gallery
  - `validateForm()` - Validation
  - `handleSavePress()` - Show confirmation
  - `saveRecord()` - Save to database

---

#### **C. Xem Chi Tiết Hike**

```
User clicks hike card
        ↓
navigation.navigate('ViewRecord', { recordId })
        ↓
ViewRecordScreen.js renders
        ↓
useEffect(() => loadRecord(), [])
        ↓
database.getHikeById(recordId)
        ↓
[Web]:
  this.webData.find(hike => hike.id === recordId)
[Native]:
  db.getFirstAsync('SELECT * FROM hikes WHERE id = ?', [recordId])
        ↓
setRecord(hike)
        ↓
ScrollView displays:
  - Header with back arrow + menu (...)
  - Photo (if available)
  - Basic Information Card:
    • Name, Location, Date
    • Length, Difficulty, Parking
  - Additional Details Card:
    • Description
    • Weather Condition
    • Terrain Type
  - GPS Location Card:
    • Coordinates
    • "Open in Google Maps" button
  - Observations Card:
    • List of observations
    • "Add Observation" button
        ↓
[Open in Google Maps]
User clicks "Open in Google Maps"
        ↓
openInMaps()
        ↓
[Android]: Linking.openURL(`geo:${lat},${lng}?q=${lat},${lng}`)
[iOS]: Linking.openURL(`maps:0,0?q=${lat},${lng}`)
        ↓
Google Maps app opens
```

**File liên quan:**
- `screens/ViewRecordScreen.js`
- Uses `react-native` Linking API for maps

---

#### **D. Menu Options (Edit/Share/Delete)**

```
[In ViewRecordScreen]
User clicks "..." (dots-vertical icon)
        ↓
showOptionsMenu()
        ↓
Alert.alert('Options', 'Choose an action', [
  { text: 'Edit', onPress: editRecord },
  { text: 'Share', onPress: shareRecord },
  { text: 'Delete', onPress: deleteRecord, style: 'destructive' },
  { text: 'Cancel', style: 'cancel' }
])
        ↓
[Edit]
  navigation.navigate('EditRecord', { recordId })
[Share]
  Alert.alert('Share Feature', '...')
[Delete]
  Alert.alert('Confirm Delete', 'Are you sure?', [
    { text: 'Cancel' },
    { text: 'Delete', onPress: () => {
        database.deleteHike(recordId)
        navigation.goBack()
      }
    }
  ])
```

---

#### **E. Chỉnh Sửa Hike**

```
User selects "Edit" from menu
        ↓
navigation.navigate('EditRecord', { recordId })
        ↓
EditRecordScreen.js renders
        ↓
useEffect(() => loadRecord(), [])
        ↓
database.getHikeById(recordId)
        ↓
Populate form with existing data:
  setTitle(record.name)
  setLocationText(record.location)
  setDate(record.date)
  setParkingAvailable(record.parking_available === 1)
  setLength(record.length.toString())
  setDifficulty(record.difficulty)
  setDescription(record.description)
  setWeatherCondition(record.weather_condition)
  setTerrainType(record.terrain_type)
  setPhotoUri(record.photo_uri)
  setGpsLocation({
    latitude: record.latitude,
    longitude: record.longitude
  })
        ↓
User modifies fields
        ↓
User clicks "Save Changes"
        ↓
handleSavePress()
        ↓
validateForm()
        ↓
[If valid] → setShowConfirmation(true)
        ↓
Confirmation modal: "Confirm Changes"
        ↓
User clicks "💾 Save Changes"
        ↓
saveRecord()
        ↓
database.updateHike(recordId, hikeData)
        ↓
[Web]:
  index = this.webData.findIndex(h => h.id === recordId)
  this.webData[index] = { ...hikeData, id: recordId }
[Native]:
  db.runAsync(
    `UPDATE hikes SET name=?, location=?, ... WHERE id=?`,
    [name, location, ..., recordId]
  )
        ↓
Snackbar: "Hike updated successfully"
        ↓
navigation.goBack() → ViewRecordScreen
        ↓
ViewRecordScreen refreshes with new data
```

**File liên quan:**
- `screens/EditRecordScreen.js` (835 lines)
- Similar to AddRecordScreen but with data loading

---

#### **F. Platform-Specific Code (Web vs Native)**

Database.js sử dụng Platform API để xử lý khác biệt:

```javascript
// database/Database.js

constructor() {
  this.isWeb = Platform.OS === 'web';
  
  if (this.isWeb) {
    // Web: In-memory storage
    this.webData = [];
    this.db = null;
  } else {
    // Native: SQLite database
    this.db = null; // Will be initialized in init()
  }
}

async init() {
  if (this.isWeb) {
    console.log('Web mode: Using in-memory storage');
    this.isInitialized = true;
    return;
  }
  
  // Native: Open SQLite database
  this.db = await SQLite.openDatabaseAsync('mhike.db');
  await this.createTables();
  await this.insertSampleHikes();
  this.isInitialized = true;
}

async addHike(hikeData) {
  await this.initPromise;
  
  if (this.isWeb) {
    // Web implementation
    const newHike = {
      ...hikeData,
      id: Date.now(),
      created_at: new Date().toISOString()
    };
    this.webData.push(newHike);
    return newHike.id;
  }
  
  // Native implementation
  const result = await this.db.runAsync(
    `INSERT INTO hikes (...) VALUES (?, ?, ...)`,
    [hikeData.name, hikeData.location, ...]
  );
  return result.lastInsertRowId;
}
```

---

## 🔗 So Sánh Luồng: Android vs E-G

| Tính Năng | Native Android (Java) | E-G Cross-Platform (React Native) |
|-----------|----------------------|-----------------------------------|
| **Database** | SQLite (DatabaseHelper) | expo-sqlite (native) / in-memory (web) |
| **Navigation** | Intent-based (Activity) | React Navigation (Stack) |
| **UI Framework** | XML layouts + Material Components | react-native-paper (Material Design) |
| **State Management** | Activity fields + onSaveInstanceState | React Hooks (useState, useEffect) |
| **GPS Location** | FusedLocationProviderClient | expo-location |
| **Camera** | Intent.ACTION_IMAGE_CAPTURE | expo-image-picker |
| **Validation** | Manual checks in Activity | validateForm() function |
| **Confirmation** | AlertDialog | Modal component |
| **List Display** | RecyclerView + Adapter | FlatList |
| **Async Operations** | AsyncTask / Threads | async/await Promises |

---

## 📊 Database Schema (Giống Nhau)

Cả 2 implementations đều sử dụng schema giống nhau:

### Table: `hikes`
```sql
CREATE TABLE hikes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    parking_available INTEGER DEFAULT 0,
    length REAL,
    difficulty TEXT,
    description TEXT,
    weather_condition TEXT,
    terrain_type TEXT,
    latitude REAL,
    longitude REAL,
    photo_uri TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `observations`
```sql
CREATE TABLE observations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hike_id INTEGER NOT NULL,
    observation TEXT NOT NULL,
    time TEXT,
    additional_comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hike_id) REFERENCES hikes(id) ON DELETE CASCADE
);
```

---

## 🎯 COMP1786 Features Implementation

### ✅ Native Android (Features A-D Complete)
- **Feature A**: Add hike with all required fields ✅
- **Feature B**: View/Edit/Delete hike ✅
- **Feature C**: Add/View/Edit/Delete observations ✅
- **Feature D**: Simple + Advanced search ✅

### ⚠️ E-G Cross-Platform (Features A, B Partial)
- **Feature A**: Add hike with all required fields ✅
- **Feature B**: View/Edit/Delete hike ✅
- **Feature C**: Observations ❌ (Not yet implemented)
- **Feature D**: Search ❌ (Not yet implemented)

---

## 🚀 Setup & Run

### Native Android
```bash
# Open in Android Studio
cd D:\hiking
# Open 'app' module

# Build & Run
./gradlew assembleDebug
# Or click "Run" in Android Studio
```

### E-G Cross-Platform
```bash
cd D:\hiking\E-G

# Install dependencies
npm install

# Run on Android device
npx expo start
# Scan QR code with Expo Go app

# Run on web
npx expo start --web
```

---

## 📱 Key Files Reference

### Native Android
```
app/src/main/java/com/example/mhike/
├── MainActivity.java (400+ lines)
├── AddHikeActivity.java (500+ lines)
├── EditHikeActivity.java (450+ lines)
├── ViewHikeActivity.java (600+ lines)
├── SearchActivity.java (350+ lines)
└── database/
    └── DatabaseHelper.java (800+ lines)
```

### E-G Cross-Platform
```
E-G/
├── App.js (120 lines)
├── screens/
│   ├── HomeScreen.js (350 lines)
│   ├── AddRecordScreen.js (665 lines)
│   ├── EditRecordScreen.js (835 lines)
│   └── ViewRecordScreen.js (660 lines)
├── database/
│   └── Database.js (750 lines)
└── components/
    └── RecordItem.js (120 lines)
```

---

## 🐛 Known Issues & Solutions

### E-G App

**Issue 1: Dialog/Menu component errors**
- **Error**: "Cannot read property 'level3' of undefined"
- **Cause**: react-native-paper Dialog/Menu components have theme bugs
- **Solution**: Replaced with native Modal and Alert.alert

**Issue 2: jimp-compact bundling error on web**
- **Error**: "Could not find MIME for Buffer <null>"
- **Cause**: Node.js modules in web bundle
- **Solution**: Added browser field stubs in package.json + metro.config.js

**Issue 3: expo-sqlite not web-compatible**
- **Cause**: SQLite only works on native platforms
- **Solution**: Added Platform.OS checks with in-memory webData array fallback

**Issue 4: Database initialization race condition**
- **Error**: "Cannot read property 'getAllAsync' of null"
- **Cause**: Database methods called before init() completed
- **Solution**: Added `await this.initPromise` to all database methods

---

## 📝 Notes

- **Android app**: Production-ready với đầy đủ features A-D
- **E-G app**: Đang phát triển, cần hoàn thiện features C-D
- Both apps share same database schema for consistency
- E-G app has better cross-platform support (Android + iOS + Web)
- Native Android app has better performance and native feel

---

## 👨‍💻 Development Status

**Last Updated**: October 20, 2025

**Android Native**: ✅ Complete (100%)
**E-G Cross-Platform**: ⚠️ In Progress (70%)
- ✅ Core CRUD operations
- ✅ GPS & Photo integration
- ✅ Form validation & confirmation
- ❌ Search functionality
- ❌ Observations feature

---

## 📚 Technologies Used

### Native Android
- Java 8+
- Android SDK 24+ (Nougat)
- SQLite Database
- Material Design Components
- Google Play Services (Location)
- RecyclerView, CardView

### E-G Cross-Platform
- React Native 0.74.5
- Expo SDK 51.0.28
- react-native-paper 5.12.5
- expo-sqlite 14.0.6
- expo-location 17.0.1
- expo-image-picker 15.0.7
- @react-navigation/native 6.1.18

---

**Author**: COMP1786 Student  
**Course**: Mobile Application Development  
**Institution**: University of Greenwich
