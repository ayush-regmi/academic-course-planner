import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// /demo: a link that opens the demo directly, without the login page.
export default function DemoEntry() {
  const { isDemo, startDemo } = useAuth();

  useEffect(() => {
    if (!isDemo) startDemo();
  }, [isDemo, startDemo]);

  return isDemo ? <Navigate to="/" replace /> : null;
}
