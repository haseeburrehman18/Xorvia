import { Suspense } from "react";
import ForgotPasswordPage from "../../../components/ForgotPassword";

export const metadata = { title: "Reset your password | Xorvia" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordPage />
    </Suspense>
  );
}
