import React, { useState, useEffect } from "react";
import {
  getCurrentPositionAsync,
  requestForegroundPermissionsAsync,
} from "expo-location";
import { GpsFixed} from "phosphor-react-native";


import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StyleSheet,
  ImageBackground,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import ForecastCard from "../components/forecastCard.jsx";

export default function Home() {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [location, setLocation] = useState(null);
  const [city, setCity] = useState("");
  const [mapSelectMode, setMapSelectMode] = useState(false);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  const API_KEY = "cbfd5a4771d758942a12755548f78990";


  useEffect(() => {
    getLocationInfo();
  }, []);


  async function getLocationInfo() {
    setLoading(true);
    setError(null);
    try {
      const permission = await requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Error", "Location access denied. Using fallback (Delhi).");
        const latitude = 28.6139;
        const longitude = 77.2090;
        setLocation({ latitude, longitude });
        await fetchWeatherByCoordinates(latitude, longitude);
        return;
      }


      const loc = await getCurrentPositionAsync();
      const { latitude, longitude } = loc.coords;
      setLocation({ latitude, longitude });
      await fetchWeatherByCoordinates(latitude, longitude);
    } catch (err) {
      Alert.alert("Error", "Could not retrieve location. Using fallback (Delhi).");
      const latitude = 28.6139;
      const longitude = 77.2090;
      setLocation({ latitude, longitude });
      await fetchWeatherByCoordinates(latitude, longitude);
    } finally {
      setLoading(false);
    }
  }


  async function fetchWeatherByCoordinates(lat, lon) {
    setLoading(true);
    setError(null);
    try {
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );


      if (!weatherRes.ok || !forecastRes.ok) {
        const errorData = await weatherRes.json();
        throw new Error(errorData?.message || "Failed to fetch weather.");
      }


      const weather = await weatherRes.json();
      const forecast = await forecastRes.json();


      setWeatherData(weather);
      setForecastData(forecast);
    } catch (err) {
      setError(err.message);
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  }


  async function fetchWeatherByCityName() {
    if (!city) return;
    setLoading(true);
    setError(null);
    try {
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city
        )}&appid=${API_KEY}&units=metric`
      );
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          city
        )}&appid=${API_KEY}&units=metric`
      );

      if (!weatherRes.ok) {
        const err = await weatherRes.json().catch(() => ({}));
        throw new Error(err.message || "City not found.");
      }

      if (!forecastRes.ok) {
        const err = await forecastRes.json().catch(() => ({}));
        throw new Error(err.message || "Forecast not found for this city.");
      }

      const weather = await weatherRes.json();
      const forecast = await forecastRes.json();
      const lat = weather?.coord?.lat;
      const lon = weather?.coord?.lon;

      if (lat != null && lon != null) {
        setLocation({ latitude: lat, longitude: lon });
      }
      setWeatherData(weather);
     setForecastData(forecast);
    } catch (err) {
      setError(err.message);
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  }


  function handleMapPress(event) {
    if (!mapSelectMode) return;


    const { coordinate } = event.nativeEvent;
    setLocation(coordinate);
    fetchWeatherByCoordinates(coordinate.latitude, coordinate.longitude);
    setMapSelectMode(false);
    setIsMapVisible(false);
  }


  return (
    <ImageBackground
      source={{ uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIPGob5lqyp120ztHIS8QwR7jt7NhdxGAD7CrW2B5inrg-MvrMYSkasSLnzIoQ4aMvJD0&usqp=CAU" }}
      resizeMode="cover"
      style={{ flex: 1 }}
      blurRadius={5}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Enter city name"
            placeholderTextColor="#666"
            value={city}
            onChangeText={setCity}
            style={styles.input}
          />
          <TouchableOpacity
            onPress={fetchWeatherByCityName}
            style={styles.searchButton}
          >
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>


        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={getLocationInfo}
            disabled={loading}
            style={[styles.button, loading && styles.disabledButton]}
          >
            <Text style={[styles.buttonText, loading && styles.disabledButtonText]}>
              Current Location
            </Text>
            <GpsFixed size={24} color={loading ? "#888" : "black"} />
          </TouchableOpacity>


          <TouchableOpacity
            onPress={() => {
              setMapSelectMode(true);
              setIsMapVisible(true);
              Alert.alert("Tap on the map", "Tap on the map to choose a location");
            }}
            disabled={loading}
            style={[styles.button, loading && styles.disabledButton]}
          >
            <Text style={[styles.buttonText, loading && styles.disabledButtonText]}>
              {mapSelectMode ? "Tap on Map..." : "Choose on Map"}
            </Text>
            
          </TouchableOpacity>
        </View>


        {location && (
          <Text style={{ textAlign: "center", color: "#444", marginTop: 10 }}>
            Coordinates: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </Text>
        )}


        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Fetching Data...</Text>
          </View>
        )}


        {isMapVisible && !loading && (
          <View style={styles.mapContainer}>
            <MapView
              onPress={handleMapPress}
              zoomEnabled={true}
              style={styles.map}
              initialRegion={{
                latitude: location?.latitude || 20.5937,
                longitude: location?.longitude || 78.9629,
                latitudeDelta: 10,
                longitudeDelta: 10,
              }}
            >
              {location && <Marker coordinate={location} />}
            </MapView>
          </View>
        )}


        {error && !loading && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {error}</Text>
          </View>
        )}


        {weatherData && !loading && !error && (
          <>
            <View style={styles.weatherHeader}>
              <Text style={styles.cityText}>{weatherData.name}</Text>
              <Text style={styles.tempText}>
                {Math.round(weatherData.main.temp)} ℃
              </Text>
            </View>


            <View style={styles.weatherDetailsContainer}>
              <Text style={styles.detailsTitle}>More Details</Text>
              <View style={styles.infoContainer}>
                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Feels Like</Text>
                    <Text style={styles.infoValue}>
                      {Math.round(weatherData.main.feels_like)} ℃
                    </Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Pressure</Text>
                    <Text style={styles.infoValue}>{weatherData.main.pressure} hPa</Text>
                  </View>
                </View>


                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Humidity</Text>
                    <Text style={styles.infoValue}>{weatherData.main.humidity} %</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Wind</Text>
                    <Text style={styles.infoValue}>
                      {weatherData.wind.speed} m/s
                    </Text>
                  </View>
                </View>


                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Visibility</Text>
                    <Text style={styles.infoValue}>{weatherData.visibility} m</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Description</Text>
                    <Text style={styles.infoValue}>
                      {weatherData.weather[0]?.description}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </>
        )}


        <ScrollView horizontal={true} style={styles.forecastScroll}>
          <View style={styles.forecastContainer}>
           {forecastData?.list?.length > 0 && !loading && !error ? (
              forecastData.list.map((item) => (
                <ForecastCard key={item.dt} item={item} />
              ))
            ) : (
              !loading &&
              !error && <Text style={styles.noForecastText}>No forecast data available.</Text>
            )}
          </View>
        </ScrollView>
        
      </ScrollView>
      
    </ImageBackground>
  );
}


const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "white",
    marginRight: 8,
  },
  searchButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  searchButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    paddingHorizontal: 10,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#fff",
    marginHorizontal: 6,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 6,
    color: "black",
  },
  disabledButtonText: {
    color: "#888",
  },
  loadingContainer: {
    padding: 20,
  },
  loadingText: {
    textAlign: "center",
    marginTop: 10,
    color: "#555",
  },
  mapContainer: {
    marginVertical: 10,
  },
  map: {
    height: 300,
    marginHorizontal: 10,
    borderRadius: 10,
  },
  errorContainer: {
    padding: 20,
  },
  errorText: {
    color: "red",
    textAlign: "center",
  },
  weatherHeader: {
    alignItems: "center",
    marginTop: 20,
  },
  cityText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "yellow",
  },
  tempText: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#333",
  },
  weatherDetailsContainer: {
    backgroundColor: "rgba(255,255,255,0.7)",
    marginHorizontal: 10,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#555",
    textAlign: "center",
  },
  infoContainer: {
    marginTop: 10,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  infoItem: {
    flex: 1,
    alignItems: "center",
  },
  infoLabel: {
    fontWeight: "bold",
    color: "#333",
  },
  infoValue: {
    marginTop: 5,
    color: "#007AFF",
  },
  forecastScroll: {
    marginTop: 20,
  },
  forecastContainer: {
    flexDirection: "row",
  },
  noForecastText: {
    textAlign: "center",
    color: "#555",
    fontSize: 16,
  },
});
