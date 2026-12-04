// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Redirect } from "expo-router";
// import { useEffect, useState } from "react";
// import { ActivityIndicator, StyleSheet, View } from "react-native";

// export default function IndexScreen() {
//   const [route, setRoute] = useState<string | null>(null);

//   useEffect(() => {
//     AsyncStorage.getItem("pocketflow_onboarding_completed").then((value) => {
//       setRoute(value === "true" ? "/(auth)/login" : "/(auth)/onboarding");
//     });
//   }, []);

//   if (!route) {
//     return (
//       <View style={styles.loading}>
//         <ActivityIndicator size="large" color="#1578E8" />
//       </View>
//     );
//   }

//   return <Redirect href={route as never} />;
// }

// const styles = StyleSheet.create({
//   loading: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//   },
// });

import { Redirect } from "expo-router";

export default function IndexScreen() {
  return <Redirect href="/(auth)/login" />;
}
