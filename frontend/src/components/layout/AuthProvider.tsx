import { useEffect, ReactNode } from "react";
import { useAppDispatch } from "../../hooks/reduxHooks";
import { restoreSession } from "../../store/features/authThunks";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return <>{children}</>;
}