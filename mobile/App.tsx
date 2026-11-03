import React, { useEffect } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/auth/AuthContext";
import RootNavigator from "./src/navigation/RootNavigator";
export default function App() {
  useEffect(() => {
    if (Platform.OS !== "web") return;
    document.title = "RideAlong — A little further, together";
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content =
      "Find a ride or share your spare seats. Carpool along your route with RideAlong.";
    document.head.appendChild(meta);
    const fonts = document.createElement("link");
    fonts.rel = "stylesheet";
    fonts.href =
      "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap";
    document.head.appendChild(fonts);
    const style = document.createElement("style");
    style.textContent = `html,body,#root{height:100%;margin:0;background:#F6F6F0}body{font-family:Manrope,system-ui,sans-serif}*{box-sizing:border-box}input:focus-visible,button:focus-visible,[role=button]:focus-visible,[role=tab]:focus-visible{outline:2px solid #315C43!important;outline-offset:3px}input{color-scheme:light}a{color:inherit}button{font-family:inherit}::selection{background:#D8EDAE}::-webkit-scrollbar{width:6px}::-webkit-scrollbar-thumb{background:#CDD4C5;border-radius:8px}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
    document.head.appendChild(style);
    return () => {
      meta.remove();
      fonts.remove();
      style.remove();
    };
  }, []);
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
