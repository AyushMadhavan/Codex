// src/utils/types/settings.ts
import { SupportedLanguage } from "./problem";

export interface ISettings {
  fontSize: string;
  theme: string;
  language: SupportedLanguage;
  settingsModalIsOpen: boolean;
}