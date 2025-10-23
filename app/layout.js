import "bootstrap/dist/css/bootstrap.min.css"
import "./responsive.css";
import "./global.css";
import "./fonting.css";
import NextTopLoader from "nextjs-toploader";
import { AuthProvider } from "./context_hooks/AuthContext";


export default function RootLayout({ children }) {
  return (
    <AuthProvider>
      <html lang="en">
        <body>
          <div style={{ position: "fixed", top: 0, zIndex: 10000 }}>
            <NextTopLoader
              showSpinner={false}
              height={4}
              // color="#FFFFFF"
              color="#1375BA"
            />
          </div>
          {children}
        </body>
      </html>
    </AuthProvider>
  );
}
