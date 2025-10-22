import React from "react";
import {
  Cloud,
  CloudRain,
  CloudSnow,
  Sun as SunIcon,
} from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";



function getWeatherIcon(weather, color = "#fff") {
  switch (weather) {
    case "Clear":
      return <SunIcon size={45} color={color} />;
    case "Snow":
      return <CloudSnow size={45} color={color} />;
    case "Clouds":
      return <Cloud size={45} color={color} />;
    case "Rain":
    case "Drizzle":
    case "Thunderstorm":
      return <CloudRain size={45} color={color} />;
    default:
      return <Cloud size={45} color={color} />;
  }
}


const styles = StyleSheet.create({
  card: {
    margin: 7,
    borderRadius: 8,
    height: 220,
    width: 120,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  timeText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 5,
  },
  tempText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginTop: 8,
  },
  weatherText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  bottomView: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#333",
    borderRadius: 4,
    paddingHorizontal: 8,
    height: 40,
    width: 120,
    alignSelf: "center",
  },
  dayText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },
  bottomTemp: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "bold",
  },
});


export default function ForecastCard({ item, temperatureUnit = "°C" }) {
  if (!item || !item.dt_txt || !item.main) return null;


  const [dateStr, timeStr] = item.dt_txt.split(" ");
  const reqtime = timeStr?.slice(0, 5) ?? "";


  const tempCelsius = Math.round(item.main.temp);
  const tempFahrenheit = Math.round((tempCelsius * 9) / 5 + 32);
  const weather = item.weather?.[0]?.main ?? "Unknown";


  const displayTemp =
    temperatureUnit === "°F" ? `${tempFahrenheit}°F` : `${tempCelsius}°C`;


  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dateObj = new Date(item.dt_txt);
  const day = weekdays[dateObj.getDay()];


  return (
    
      
      <View style={styles.card}>
        <Text style={styles.timeText}>{reqtime}</Text>
        {getWeatherIcon(weather)}
        <Text style={styles.tempText}>{displayTemp}</Text>
        <Text style={styles.weatherText}>{weather}</Text>
      
<View style={styles.bottomView}>
    
        <Text style={styles.dayText}>{day}</Text>
        <Text style={styles.bottomTemp}>{displayTemp}</Text>
      
    </View></View>
  );
}









