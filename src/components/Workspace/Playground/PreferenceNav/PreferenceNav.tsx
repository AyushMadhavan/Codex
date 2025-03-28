import { useState, useEffect } from "react";
import { AiOutlineFullscreen, AiOutlineFullscreenExit } from "react-icons/ai";
import { ISettings } from "../Playground";
import SettingsModal from "@/components/Modals/SettingsModal";

type PreferenceNavProps = {
  settings: ISettings;
  setSettings: React.Dispatch<React.SetStateAction<ISettings>>;
  setLanguage: React.Dispatch<React.SetStateAction<string>>;
};

const PreferenceNav: React.FC<PreferenceNavProps> = ({ setSettings, settings, setLanguage }) => {
  const [isFullScreen, setIsFullScreen] = useState(false);

  const handleFullScreen = () => {
    if (isFullScreen) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
    setIsFullScreen(!isFullScreen);
  };

  useEffect(() => {
    function exitHandler(e: any) {
      if (!document.fullscreenElement) {
        setIsFullScreen(false);
        return;
      }
      setIsFullScreen(true);
    }

    if (document.addEventListener) {
      document.addEventListener("fullscreenchange", exitHandler);
      document.addEventListener("webkitfullscreenchange", exitHandler);
      document.addEventListener("mozfullscreenchange", exitHandler);
      document.addEventListener("MSFullscreenChange", exitHandler);
    }

    return () => {
      if (document.removeEventListener) {
        document.removeEventListener("fullscreenchange", exitHandler);
        document.removeEventListener("webkitfullscreenchange", exitHandler);
        document.removeEventListener("mozfullscreenchange", exitHandler);
        document.removeEventListener("MSFullscreenChange", exitHandler);
      }
    };
  }, [isFullScreen]);

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(event.target.value);
  };

  return (
    <div className="flex items-center justify-between h-11 w-full bg-dark-layer-2/50 backdrop-blur-md border-b border-dark-divider-border-2/50">
      <div className="flex items-center text-white">
        <select
          onChange={handleLanguageChange}
          className="bg-dark-fill-3/50 text-dark-label-2 rounded px-2 py-1 border border-dark-divider-border-2/50 focus:outline-none focus:ring-1 focus:ring-dark-blue-s transition"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
        </select>
      </div>

      <div className="flex items-center m-2">
        <button className="preferenceBtn group" onClick={handleFullScreen}>
          <div className="h-4 w-4 text-dark-gray-6 font-bold text-lg">
            {!isFullScreen ? <AiOutlineFullscreen /> : <AiOutlineFullscreenExit />}
          </div>
          <div className="preferenceBtn-tooltip">Full Screen</div>
        </button>
      </div>
      {settings.settingsModalIsOpen && <SettingsModal settings={settings} setSettings={setSettings} />}
    </div>
  );
};

export default PreferenceNav;