import { HomePreview } from "@/components/classroom/home-preview";

import type { ReactNode } from "react";

interface AuthSplitProps {
  children: ReactNode;
}

/** The form of an account page, with a picture of a study day beside it on a wide screen. */
export function AuthSplit({ children }: AuthSplitProps) {
  return (
    <div className="auth-split">
      <div className="narrow-page">{children}</div>
      <div className="feature-panel auth-side">
        <p className="auth-side-title">Mỗi ngày một ít, thấy mình tiến bộ</p>
        <HomePreview />
      </div>
    </div>
  );
}
