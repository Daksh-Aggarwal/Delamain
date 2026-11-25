import React, { useEffect } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/auth/AuthContext";
import RootNavigator from "./src/navigation/RootNavigator";
export default function App() {
  useEffect(() => {
    if (Platform.OS !== "web") return;
    document.title = "Blah Blah | Carpool";
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content =
      "Find a ride or share your spare seats. Carpool along your route with Blah Blah.";
    document.head.appendChild(meta);
    const fonts = document.createElement("link");
    fonts.rel = "stylesheet";
    fonts.href =
      "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap";
    document.head.appendChild(fonts);
    const style = document.createElement("style");
    style.textContent = `html,body,#root{height:100%;margin:0;background:#F8FAF8}body{font-family:Manrope,-apple-system,BlinkMacSystemFont,sans-serif;color:#0F172A}*{box-sizing:border-box}input:focus-visible,button:focus-visible,[role=button]:focus-visible,[role=tab]:focus-visible{outline:2px solid #0E4D34!important;outline-offset:2px}input{color-scheme:light}a{color:inherit}button{font-family:inherit}::selection{background:#D1FAE5;color:#0E4D34}::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-thumb{background:#CBD5E1;border-radius:8px}::-webkit-scrollbar-track{background:transparent}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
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
