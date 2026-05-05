"use client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@/store/store";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function RootLayout({ children, params: { lang } }) {
    const direction = lang === "ar" ? "rtl" : "ltr";

  return (
    <html lang={lang || "en"} dir={direction}>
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
