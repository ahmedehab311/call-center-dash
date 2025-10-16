// // store/store.js
// "use client";
// import { configureStore } from "@reduxjs/toolkit";
// import themeReducer from "./slices/themeSlice";
// import sidebarReducer from "./slices/sidebarSlice";
// import languageReducer from "./slices/languageSlice";
// import authReducer from "./slices/authSlice";
// import sectionsReducer from "./slices/sectionsSlice";
// // import itemsReducer from "./slices/itemsSlice";
// // import settingsReducer from "./slices/systemSlice";
// import allLanguageReducer from "./slices/allLanguageSlice";
// import statusReducer from "./slices/statusSlice";
// import pushUpdateReducer from "./slices/pushUpdateSlice";
// import deviceReducer from "./slices/devicesStatus";
// import systemRoleReducer from "./slices/systemRoleSlice";
// const store = configureStore({
//   reducer: {
//     // settings: settingsReducer,
//     theme: themeReducer,
//     // sidebar: sidebarReducer,
//     language: languageReducer,
//     auth: authReducer,
//     sections: sectionsReducer,
//     // items: itemsReducer,
//     languages: allLanguageReducer,
//     statuses: statusReducer,
//     statuses: statusReducer,
//     PushUpdatestatuses: pushUpdateReducer,
//     DevicesStatuses: deviceReducer,  systemRole: systemRoleReducer,
//   },
// });

// export default store;

"use client";
import { configureStore, combineReducers } from "@reduxjs/toolkit";
  import { persistReducer, persistStore } from "redux-persist";
  import storage from "./storage";
  import themeReducer from "./slices/themeSlice";
  // import sidebarReducer from "./slices/sidebarSlice";
  import languageReducer from "./slices/languageSlice";
  import authReducer from "./slices/authSlice";
  import sectionsReducer from "./slices/sectionsSlice";
  import allLanguageReducer from "./slices/allLanguageSlice";
  import statusReducer from "./slices/statusSlice";
  import pushUpdateReducer from "./slices/pushUpdateSlice";
  import deviceReducer from "./slices/devicesStatus";
  import systemRoleReducer from "./slices/systemRoleSlice";


  const persistConfig = {
    key: "systemRole",
    storage,
    whitelist: ["systemRole"], 
  };


  const rootReducer = combineReducers({
    theme: themeReducer,
    // sidebar: sidebarReducer,
    language: languageReducer,
    auth: authReducer,
    sections: sectionsReducer,
    languages: allLanguageReducer,
    statuses: statusReducer,
    PushUpdatestatuses: pushUpdateReducer,
    DevicesStatuses: deviceReducer,
    systemRole: systemRoleReducer,
  });

  const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // تجاهل actions اللي عندها هذه القيم غير serializable
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});


  export const persistor = persistStore(store);

  export default store;
