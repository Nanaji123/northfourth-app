import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar, Dimensions, PermissionsAndroid, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { useAppDispatch, useAppSelector } from '../../store';
import { sendConnectRequest } from '../../store/slices/nearbySlice';
import { MainStackParamList, NearbyUserType } from '../../navigation/types';
import { Colors } from '../../theme/colors';
import { FontSize, FontWeight } from '../../theme/typography';
import { BorderRadius, Spacing } from '../../theme/spacing';

const { width } = Dimensions.get('window');

type NavProp = NativeStackNavigationProp<MainStackParamList>;

// Base coordinate (e.g. San Francisco or a generic location)
const BASE_LAT = 37.7749;
const BASE_LNG = -122.4194;

const getCoords = (angleDeg: number, distKm: number) => {
  // Approximate conversion: 1 degree latitude is ~111km
  // 1 degree longitude is ~111km * cos(latitude)
  const latOffset = (distKm / 111) * Math.cos((angleDeg * Math.PI) / 180);
  const lngOffset = (distKm / (111 * Math.cos((BASE_LAT * Math.PI) / 180))) * Math.sin((angleDeg * Math.PI) / 180);
  return {
    latitude: BASE_LAT + latOffset,
    longitude: BASE_LNG + lngOffset,
  };
};

const NearbyScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const users = useAppSelector(s => s.nearby.users);

  React.useEffect(() => {
    const requestLocationPermission = async () => {
      if (Platform.OS === 'android') {
        try {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: 'Location Permission',
              message: 'App needs access to your location.',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );
        } catch (err) {
          console.warn(err);
        }
      }
    };
    requestLocationPermission();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Nearby Devs</Text>
          <Text style={styles.subtitle}>{users.length} builders near you</Text>
        </View>
        <TouchableOpacity
          style={styles.requestsBtn}
          onPress={() => navigation.navigate('ConnectionRequests')}>
          <Ionicons name="people-outline" size={18} color={Colors.primary} />
          <Text style={styles.requestsBtnText}>Requests</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing['3xl'] }}>

        {/* ── Map ── */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: BASE_LAT,
              longitude: BASE_LNG,
              latitudeDelta: 0.04,
              longitudeDelta: 0.04,
            }}
            showsUserLocation
            showsMyLocationButton
            pitchEnabled={false}
          >
            <UrlTile
              urlTemplate="https://a.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maximumZ={19}
              flipY={false}
            />
            {/* User's own center marker could go here, or handled by showsUserLocation */}

            {users.map(user => {
              const coords = getCoords(user.angle, user.distanceKm);
              return (
                <Marker
                  key={user.id}
                  coordinate={coords}
                  onPress={() => navigation.navigate('DevProfileView', { user })}
                >
                  <View style={styles.markerContainer}>
                    <View style={[styles.markerPin, { backgroundColor: user.color }]}>
                      <Text style={styles.markerText}>{user.initials}</Text>
                    </View>
                    <View style={[styles.markerTriangle, { borderTopColor: user.color }]} />
                  </View>
                </Marker>
              );
            })}
          </MapView>
        </View>

        {/* ── Nearby dev cards ── */}
        <View style={styles.cardsSection}>
          <Text style={styles.cardsSectionTitle}>Builders in your area</Text>

          {users.map((user) => (
            <TouchableOpacity
              key={user.id}
              style={styles.devCard}
              onPress={() => navigation.navigate('DevProfileView', { user })}
              activeOpacity={0.8}>
              {/* Avatar */}
              <View style={[styles.cardAvatar, { backgroundColor: user.color + '18' }]}>
                <Text style={[styles.cardAvatarText, { color: user.color }]}>
                  {user.initials}
                </Text>
              </View>

              {/* Info */}
              <View style={styles.cardInfo}>
                <View style={styles.cardNameRow}>
                  <Text style={styles.cardName}>{user.name}</Text>
                  <View style={[styles.roleBadge, { backgroundColor: user.color + '15' }]}>
                    <Text style={[styles.roleBadgeText, { color: user.color }]}>
                      {user.role}
                    </Text>
                  </View>
                </View>
                <View style={styles.distanceRow}>
                  <Ionicons name="location-outline" size={12} color={Colors.textMuted} />
                  <Text style={styles.distanceText}>{user.distance} away</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.skillsRow}>
                    {user.skills.map(s => (
                      <View key={s} style={styles.skillChip}>
                        <Text style={styles.skillText}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Action */}
              <TouchableOpacity
                style={[
                  styles.connectBtn,
                  user.connected && styles.connectBtnActive,
                  user.requestSent && styles.connectBtnSent,
                ]}
                onPress={() => {
                  if (!user.connected && !user.requestSent) {
                    dispatch(sendConnectRequest(user.id));
                  }
                }}>
                <Ionicons
                  name={user.connected ? 'checkmark' : user.requestSent ? 'time-outline' : 'person-add-outline'}
                  size={16}
                  color={user.connected || user.requestSent ? Colors.textSecondary : Colors.white}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold as any, color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  requestsBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.primaryLight, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
  },
  requestsBtnText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold as any },

  // Map
  mapContainer: {
    height: 350,
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.backgroundCard,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: Spacing.xl,
  },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  // Custom Marker
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerPin: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.white,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  markerText: {
    color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.bold as any,
  },
  markerTriangle: {
    width: 0, height: 0,
    borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8,
    borderStyle: 'solid',
    backgroundColor: 'transparent',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },

  cardsSection: { paddingHorizontal: Spacing.md },
  cardsSectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary, marginBottom: Spacing.md, paddingHorizontal: Spacing.xs },
  devCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  cardAvatar: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardAvatarText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold as any },
  cardInfo: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 2 },
  cardName: { fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  roleBadgeText: { fontSize: 10, fontWeight: FontWeight.bold as any },
  distanceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.sm },
  distanceText: { fontSize: FontSize.xs, color: Colors.textMuted },
  skillsRow: { flexDirection: 'row', gap: Spacing.xs },
  skillChip: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.surfaceBorder, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  skillText: { fontSize: 10, color: Colors.textSecondary },
  connectBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  connectBtnActive: { backgroundColor: Colors.backgroundCard, borderWidth: 1, borderColor: Colors.surfaceBorder },
  connectBtnSent: { backgroundColor: Colors.backgroundCard, borderWidth: 1, borderColor: Colors.surfaceBorder },
});

export default NearbyScreen;
