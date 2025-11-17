"use client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@/store/store";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function RootLayout({ children, params: { lang } }) {
  return (
    <html lang={lang || "en"}>
      <body>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            {children}
          </PersistGate>
        </Provider>
      </body>
    </html>
  );
}
