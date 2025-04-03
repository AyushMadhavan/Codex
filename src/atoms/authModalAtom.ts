import { atom } from "recoil";

export type AuthModalState = {
  isOpen: boolean;
  type: "login" | "register" | "forgotPassword";
  buttonPosition?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
};

const initialAuthModalState: AuthModalState = {
  isOpen: false,
  type: "login",
  buttonPosition: undefined, // Optional field, initially undefined
};

export const authModalState = atom<AuthModalState>({
  key: "authModalState",
  default: initialAuthModalState,
});