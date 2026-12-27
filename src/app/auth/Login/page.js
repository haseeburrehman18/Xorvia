import { Suspense } from "react";
import LoginPage from "../../../components/Login";

export const metadata = { title: "Sign in | Xorvia" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
